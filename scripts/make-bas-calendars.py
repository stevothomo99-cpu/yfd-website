#!/usr/bin/env python3
"""Regenerate the BAS due-date calendar files for a financial year.

Usage: python3 scripts/make-bas-calendars.py 2027   # for FY 2027-28 (1 Jul 2027 - 30 Jun 2028)
Writes src/assets/calendars/bas-quarterly-YYYY-YY.ics and bas-monthly-YYYY-YY.ics.
Uses the ATO's standard (self-lodger) dates; weekend dates move to the next business day.
Check the ATO site for deferrals before publishing, then update /bas-due-dates/ to match.
"""
import datetime as dt, sys, os

def nbd(d):
    while d.weekday() >= 5:
        d += dt.timedelta(days=1)
    return d

def ics(name, events):
    L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Your Finance Dept//BAS due dates//EN', 'CALSCALE:GREGORIAN',
         'METHOD:PUBLISH', f'X-WR-CALNAME:{name}', 'X-WR-TIMEZONE:Australia/Brisbane']
    stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    for i, (d, summary, desc) in enumerate(events):
        L += ['BEGIN:VEVENT', f'UID:{d:%Y%m%d}-{i}@yourfinancedept.com.au', f'DTSTAMP:{stamp}',
              f'DTSTART;VALUE=DATE:{d:%Y%m%d}', f'DTEND;VALUE=DATE:{d + dt.timedelta(days=1):%Y%m%d}',
              f'SUMMARY:{summary}', f'DESCRIPTION:{desc}\\n\\nDue dates: https://yourfinancedept.com.au/bas-due-dates/',
              'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', f'DESCRIPTION:{summary} in 7 days',
              'TRIGGER:-P7D', 'END:VALARM', 'END:VEVENT']
    L.append('END:VCALENDAR')
    return '\r\n'.join(L) + '\r\n'

y = int(sys.argv[1])  # FY starts 1 July of this year
label = f'{y}-{str(y + 1)[-2:]}'
quarters = [(f'Q1 (Jul-Sep {y})', dt.date(y, 10, 28)), (f'Q2 (Oct-Dec {y})', dt.date(y + 1, 2, 28)),
            (f'Q3 (Jan-Mar {y + 1})', dt.date(y + 1, 4, 28)), (f'Q4 (Apr-Jun {y + 1})', dt.date(y + 1, 7, 28))]
q_events = [(nbd(d), f'BAS due: {n}', f'Lodge and pay your {n} BAS (lodging yourself).') for n, d in quarters]
m_events = []
for k in range(12):
    yy, mm = y + (6 + k) // 12, (6 + k) % 12 + 1
    due = dt.date(yy + 1, 2, 21) if mm == 12 else dt.date(yy + (mm == 12), mm % 12 + 1, 21)
    name = dt.date(yy, mm, 1).strftime('%B %Y')
    m_events.append((nbd(due), f'BAS due: {name} (monthly)', f'Lodge and pay your {name} monthly BAS.'))
out = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'calendars')
open(os.path.join(out, f'bas-quarterly-{label}.ics'), 'w', newline='').write(ics(f'BAS due dates {label} (quarterly)', q_events))
open(os.path.join(out, f'bas-monthly-{label}.ics'), 'w', newline='').write(ics(f'BAS due dates {label} (monthly)', m_events))
for d, s, _ in q_events + m_events:
    print(f'{d:%a %d %b %Y}  {s}')
