"""Behavioral tests of the actual contract with a narrow GenVM host substitute.
Not a replacement for deployed GenVM/consensus tests.
"""
import importlib.util
import sys
import types
import unittest
import json
import hashlib

clock = [1800000000]
sender = ['0x' + '1' * 40]
transfers = []
class Decorator:
    def __call__(self, f): return f
    @property
    def payable(self): return self
class Address(str): pass
class Return:
    def __init__(self, data): self.calldata = data
fake = types.ModuleType('genlayer')
fake.contract = types.SimpleNamespace(Contract=object)
fake.storage = types.SimpleNamespace(TreeMap=dict, DynArray=list)
fake.public = types.SimpleNamespace(write=Decorator(), view=Decorator())
fake.message = types.SimpleNamespace(sender_address=sender[0], value=0)
fake.evm = types.SimpleNamespace(contract_interface=lambda c: c)
fake.vm = types.SimpleNamespace(Return=Return)
fake.nondet = types.SimpleNamespace(web=types.SimpleNamespace(), exec_prompt=None)
types_module = types.ModuleType('genlayer.types')
types_module.Address = Address; types_module.u256 = int
sys.modules['genlayer'] = fake; sys.modules['genlayer.types'] = types_module
spec = importlib.util.spec_from_file_location('creditsplit', 'contracts/creditsplit.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
m.now = lambda: clock[0]
class Receiver:
    def __init__(self, a): self.address = a
    def emit_transfer(self, value): transfers.append((self.address, value))
m.Recipient = Receiver
A = '0x' + '1' * 40; B = '0x' + '2' * 40; X = '0x' + '3' * 40
class ContractTests(unittest.TestCase):
    def setUp(self):
        clock[0] = 1800000000; fake.message.sender_address = A; fake.message.value = 0; transfers.clear()
        self.c = m.CreditSplit(); self.c.collaborations = {}; self.c.ids = []
        self.rules = dict(id='demo', title='Demo', repository='team/repo', participants=[dict(wallet=A, github='alice'), dict(wallet=B, github='bob')], slots=[dict(id='code', category='implementation', wallet=A, weight_bps=6500, criteria=['integer math', 'fixed factor']), dict(id='docs', category='documentation', wallet=B, weight_bps=3500, criteria=['rules guide'])], deadline=clock[0]+120, challenge_seconds=60, expiry=clock[0]+600)
    def create(self): self.c.create_collaboration(json.dumps(self.rules))
    def load(self): return json.loads(self.c.get_collaboration('demo'))
    def lock(self, value=10003):
        self.create(); h=self.load()['rules_hash']
        self.c.approve_rules('demo',h); fake.message.sender_address=B; self.c.approve_rules('demo',h)
        fake.message.sender_address=A; fake.message.value=value; self.c.fund_and_lock('demo')
    def evidence(self, slot='code'):
        fake.message.sender_address = A if slot == 'code' else B
        self.c.submit_evidence('demo',slot,json.dumps(dict(commit='a'*40,path='docs/file.md',sha256='b'*64)))
    def decided(self, slot='code', outcome='SUPPORTED'):
        c=self.load(); s=self.c._slot(c,slot)
        s['evidence']={'commit':'a'*40,'path':'file.md','sha256':'b'*64}
        s['assessments'].append(dict(outcome=outcome,assessed_at=clock[0],criteria_met=[True,True],quotes=['a','b'],reason='ok',content_sha256='b'*64,provenance='VERIFIED'))
        self.c._save(c)
    def test_requires_unanimity(self):
        self.create(); fake.message.value=10000
        with self.assertRaisesRegex(ValueError,'All participants'): self.c.fund_and_lock('demo')
    def test_bad_weight(self):
        self.rules['slots'][0]['weight_bps']=6400
        with self.assertRaisesRegex(ValueError,'10000'): self.create()
    def test_duplicate_identity(self):
        self.rules['participants'][1]['github']='alice'
        with self.assertRaisesRegex(ValueError,'Duplicate'): self.create()
    def test_approval_hash(self):
        self.create()
        with self.assertRaisesRegex(ValueError,'hash mismatch'): self.c.approve_rules('demo','x')
    def test_only_sponsor_locks(self):
        self.create(); fake.message.sender_address=B
        with self.assertRaisesRegex(ValueError,'sponsor'): self.c.fund_and_lock('demo')
    def test_fund_once(self):
        self.lock()
        with self.assertRaises(ValueError): self.c.fund_and_lock('demo')
    def test_no_evidence_before_lock(self):
        self.create()
        with self.assertRaisesRegex(ValueError,'closed'): self.evidence()
    def test_no_impersonated_evidence(self):
        self.lock(); fake.message.sender_address=X
        with self.assertRaises(ValueError): self.c.submit_evidence('demo','code','{}')
    def test_no_duplicate_evidence(self):
        self.lock(); self.evidence()
        with self.assertRaisesRegex(ValueError,'once'): self.evidence()
    def test_no_branch_evidence(self):
        self.lock()
        with self.assertRaises(ValueError): self.c.submit_evidence('demo','code',json.dumps(dict(commit='main',path='file',sha256='b'*64)))
    def test_no_path_traversal(self):
        self.lock()
        with self.assertRaisesRegex(ValueError,'Unsafe'): self.c.submit_evidence('demo','code',json.dumps(dict(commit='a'*40,path='../file',sha256='b'*64)))
    def test_deadline_enforced(self):
        self.lock(); clock[0]+=120
        with self.assertRaisesRegex(ValueError,'closed'): self.evidence()
    def test_challenge_holds_only_affected_slot(self):
        self.lock(); self.decided(); self.decided('docs'); self.c.challenge('demo','code','Missing feature')
        clock[0]+=181
        with self.assertRaisesRegex(ValueError,'held'): self.c.settle_slot('demo','code')
        self.c.settle_slot('demo','docs'); self.assertTrue(self.load()['slots'][1]['settled'])
    def test_window_enforced(self):
        self.lock(); self.decided(); clock[0]+=130
        with self.assertRaisesRegex(ValueError,'window'): self.c.settle_slot('demo','code')
    def test_partial_fixed_half(self):
        self.lock(); self.decided(outcome='PARTIALLY_SUPPORTED'); clock[0]+=180; self.c.settle_slot('demo','code')
        s=self.load()['slots'][0]; self.assertEqual(int(s['earned']),int(s['budget'])//2)
    def test_insufficient_holds(self):
        self.lock(); self.decided(outcome='INSUFFICIENT_EVIDENCE'); clock[0]+=181
        with self.assertRaisesRegex(ValueError,'held'): self.c.settle_slot('demo','code')
    def test_unsubmitted_refunds(self):
        self.lock(); clock[0]+=180; self.c.settle_slot('demo','code'); self.assertEqual(self.load()['slots'][0]['earned'],'0')
    def test_expiry_returns_held(self):
        self.lock(); self.decided(outcome='INSUFFICIENT_EVIDENCE'); clock[0]+=600; self.c.settle_slot('demo','code'); self.assertTrue(self.load()['slots'][0]['expired_unresolved'])
    def test_no_early_claim(self):
        self.lock(); self.decided()
        with self.assertRaises(ValueError): self.c.claim('demo','code')
    def test_claim_owner_and_duplicate(self):
        self.lock(); self.decided(); clock[0]+=180; self.c.settle_slot('demo','code')
        fake.message.sender_address=B
        with self.assertRaises(ValueError): self.c.claim('demo','code')
        fake.message.sender_address=A; self.c.claim('demo','code')
        with self.assertRaises(ValueError): self.c.claim('demo','code')
        self.assertEqual(len(transfers),1)
    def test_conservation_including_dust(self):
        self.lock(); self.decided(outcome='PARTIALLY_SUPPORTED'); self.decided('docs',outcome='UNSUPPORTED'); clock[0]+=180
        self.c.settle_slot('demo','code'); self.c.settle_slot('demo','docs'); self.c.claim('demo','code'); self.c.refund('demo')
        self.assertEqual(sum(v for _,v in transfers),10003)
        with self.assertRaises(ValueError): self.c.refund('demo')
    def test_long_explanation_is_bounded_without_changing_decision(self):
        r=dict(reason='x'*5000,criteria_met=[True],outcome='SUPPORTED')
        normalized=m.normalize_explanation(r)
        self.assertEqual(len(normalized['reason']),1800)
        self.assertEqual(normalized['criteria_met'],[True])
        self.assertEqual(normalized['outcome'],'SUPPORTED')
    def test_empty_explanation_gets_descriptive_fallback(self):
        self.assertTrue(m.normalize_explanation(dict(reason=' '))['reason'])
    def test_schema_rejects_fabricated_quote(self):
        r=dict(outcome='SUPPORTED',criteria_met=[True],quotes=['fiction'],reason='ok',content_sha256='b'*64,provenance='VERIFIED')
        with self.assertRaisesRegex(ValueError,'quotation'): m.validate_result(r,['criterion'],'real content')
    def test_schema_rejects_ai_percentage(self):
        r=dict(outcome='SUPPORTED',criteria_met=[False],quotes=[''],reason='ok',content_sha256='b'*64,provenance='VERIFIED')
        with self.assertRaisesRegex(ValueError,'Verdict'): m.validate_result(r,['criterion'],'real content')
    def test_independent_validator_disagrees(self):
        self.lock(); self.evidence(); body=b'integer math and fixed factor'
        fake.nondet.web.get=lambda url: types.SimpleNamespace(status=200,body=json.dumps(dict(sha='a'*40,author=dict(login='alice'),commit=dict(verification=dict(verified=True)))).encode() if 'api.github' in url else body)
        c=self.load(); c['slots'][0]['evidence']['sha256']=hashlib.sha256(body).hexdigest(); self.c._save(c)
        responses=iter([dict(criteria_met=[True,True],quotes=['integer math','fixed factor'],reason='yes'),dict(criteria_met=[True,False],quotes=['integer math',''],reason='partial')])
        fake.nondet.exec_prompt=lambda *a,**k: next(responses)
        def consensus(leader,validator):
            r=leader(); self.assertFalse(validator(Return(r))); return r
        fake.vm.run_nondet=consensus; self.c.assess('demo','code')
    def test_hash_mismatch_holds_without_prompt(self):
        self.lock(); self.evidence(); fake.nondet.web.get=lambda u: types.SimpleNamespace(status=200,body=b'wrong')
        fake.nondet.exec_prompt=lambda *a,**k: self.fail('Must not call LLM for hash mismatch')
        def consensus(leader,validator):
            r=leader(); self.assertTrue(validator(Return(r))); return r
        fake.vm.run_nondet=consensus; self.c.assess('demo','code'); self.assertEqual(self.load()['slots'][0]['assessments'][0]['provenance'],'HASH_MISMATCH')
if __name__=='__main__': unittest.main()
