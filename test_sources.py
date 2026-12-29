import unittest
from unittest.mock import patch
import check_sources as s


class SourceChecks(unittest.TestCase):
    def page(self, number, entries, total):
        return f'<root><resultCode>000</resultCode><totalCount>{total}</totalCount><pageNo>{number}</pageNo>{entries}</root>'

    def test_filters(self):
        row='<item><sggCd>11740</sggCd><dealYear>2025</dealYear><dealMonth>9</dealMonth><excluUseAr>84.92</excluUseAr><dealAmount>110,000</dealAmount></item>'
        skip=row.replace('84.92','85.00')+row.replace('</item>','<cdealType>O</cdealType></item>')
        with patch.object(s,'read',side_effect=[self.page(1,row*6,12), self.page(2,row*4+skip,12)]):
            self.assertEqual(s.housing('mock','11740'),(True,'rows=12 valid84=10 median_manwon=110000.0'))
        with patch.object(s,'read',return_value=self.page(1,row,1)):
            self.assertIn('suppressed',s.housing('mock','11740')[1])
            self.assertFalse(s.housing('mock','11680')[0])

    def test_error_payloads(self):
        with patch.object(s,'read',return_value=b'{"status":"013","err":"20"}'):
            self.assertFalse(s.dart('mock')[0])
            self.assertFalse(s.kosis('mock')[0])
