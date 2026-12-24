"""Summarize Surefire XML and JaCoCo line counters; no third-party dependencies."""
import argparse
import json
from pathlib import Path
import xml.etree.ElementTree as ET

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--reports',type=Path,default=Path('backend/target/privacy-tests/surefire-reports'))
parser.add_argument('--coverage',type=Path,default=Path('backend/target/privacy-tests/site/jacoco/jacoco.xml'))
args=parser.parse_args()
files=sorted(args.reports.glob('TEST-*.xml'))
if not files: parser.error('No TEST-*.xml reports found; run scripts/test-privacy.ps1 first')
totals=dict(tests=0,failures=0,errors=0,skipped=0)
for file in files:
    suite=ET.parse(file).getroot()
    for key in totals: totals[key]+=int(suite.attrib.get(key,'0'))
result={'suites':len(files),**totals}
if args.coverage.exists():
    counters=ET.parse(args.coverage).getroot().findall('counter')
    line=next((c for c in counters if c.get('type')=='LINE'),None)
    if line is not None:
        covered=int(line.get('covered'));missed=int(line.get('missed'))
        result['lineCoverage']={'covered':covered,'missed':missed,'percent':round(100*covered/(covered+missed),2) if covered+missed else None}
print(json.dumps(result,ensure_ascii=False,indent=2))
raise SystemExit(1 if totals['failures'] or totals['errors'] else 0)
