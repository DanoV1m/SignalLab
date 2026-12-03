"""Regression checks for the local acceptance contract (not a browser run)."""
import importlib.util
import pathlib
import unittest

spec = importlib.util.spec_from_file_location('acceptance', pathlib.Path(__file__).with_name('accept-professional.py'))
A = importlib.util.module_from_spec(spec)
spec.loader.exec_module(A)

class AcceptanceContract(unittest.TestCase):
    def setUp(self): self.gates = list(A.plan('npm'))
    def test_gate_count(self): self.assertEqual(len(self.gates), 47)
    def test_expected_count(self): self.assertEqual(sum(g[4] for g in self.gates), 1770)
    def test_unique_gate_names(self): self.assertEqual(len({g[0] for g in self.gates}),len(self.gates))
    def test_academy_modular_reload_count(self):
        for e in A.ENGINES:
            for mode,n in [('portable',33),('modular',34)]:
                self.assertEqual(next(g[4] for g in self.gates if g[0]==f'{e}-academy_smoke-{mode}'),n)
    def test_every_design_distribution(self):
        for e in A.ENGINES:
            for s in A.DESIGN:
                for mode in ('portable','modular'):
                    g=next(g for g in self.gates if g[0]==f'{e}-{s[:-3]}-{mode}')
                    self.assertEqual('--modular' in g[1],mode=='modular')
    def test_positive_browser_count(self): self.assertEqual(A.count('PASS first\nPASS second\n','pass',2),2)
    def test_missing_browser_check(self):
        with self.assertRaises(ValueError): A.count('PASS first\n','pass',2)
    def test_skipped_browser_check(self):
        with self.assertRaises(ValueError): A.count('PASS first\nSKIP second\n','pass',1)
    def test_unittest_skip_rejected(self):
        with self.assertRaises(ValueError): A.count('Ran 7 tests\nOK (skipped=1)\n','unittest',7)
    def test_valid_engine(self): A.verify_engine('Browser engine: webkit\nPASS test\n','webkit')
    def test_wrong_or_missing_engine(self):
        for log in ('PASS test\n','Browser engine: chromium\n','Browser engine: firefox\nBrowser engine: chromium\n'):
            with self.subTest(log=log),self.assertRaises(ValueError): A.verify_engine(log,'firefox')
    def test_exact_browser_toolchain_accepted(self):
        self.assertIsNone(A.check_playwright('1.62.0','1.62.0'))
    def test_missing_or_wrong_browser_toolchain_rejected(self):
        for found in (None,'1.51.0','1.62.1'):
            with self.subTest(found=found),self.assertRaisesRegex(ValueError,'Browser toolchain mismatch'):
                A.check_playwright('1.62.0',found)
    def test_legacy_chromium_only(self):
        self.assertEqual([g[2] for g in self.gates if '-legacy-' in g[0]],['chromium','chromium'])

if __name__=='__main__': unittest.main()
