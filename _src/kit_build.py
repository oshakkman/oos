"""Build the OOS Starter Kit files into files/kit/.
PDFs: writes HTML to _src/kit_html/, then `node _src/kit_pdf.js` prints them (Playwright).
Excel: written here with openpyxl.
Run: python3 _src/kit_build.py && node _src/kit_pdf.js && python3 _src/kit_build.py zip
"""
import os, sys, html, zipfile
from kit import KIT, UI
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.utils import get_column_letter as CL

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'files', 'kit'); HT = os.path.join(ROOT, '_src', 'kit_html')
os.makedirs(OUT, exist_ok=True); os.makedirs(HT, exist_ok=True)
e = html.escape

CSS = '''@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;font:400 11pt/1.55 "Readex Pro",sans-serif;color:#111214;-webkit-print-color-adjust:exact;print-color-adjust:exact}
[dir=rtl] body,body[dir=rtl]{font-family:"Readex Pro",sans-serif}
.pg{width:210mm;height:297mm;overflow:hidden;display:grid;grid-template-rows:auto 1fr auto;page-break-after:always;background:#fff}
.pg:last-child{page-break-after:auto}
.hd{background:#111214;color:#fff;padding:12mm 14mm 9mm}
.top{display:flex;justify-content:space-between;align-items:center;font:500 7.5pt Unbounded,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#a9adb3}
.top b{font:700 15pt Unbounded,sans-serif;letter-spacing:-.02em;color:#fff;text-transform:none}.d{color:#E2A811;font-style:normal}
.no{color:#E2A811}
h1{font:700 26pt/1.12 Unbounded,sans-serif;letter-spacing:-.03em;margin:7mm 0 3mm}
[dir=rtl] h1,[dir=rtl] h2{font-family:Alexandria,sans-serif;letter-spacing:0}
.line{color:#c9ccd1;font-size:11pt;margin:0}
.bd{padding:10mm 14mm 0;display:grid;gap:8mm;align-content:start}
.why{border-inline-start:3px solid #E2A811;padding:1mm 5mm;font-size:11.5pt;background:#F4F2ED;border-radius:0 6px 6px 0}
[dir=rtl] .why{border-radius:6px 0 0 6px}
h2{font:600 12pt/1.2 Unbounded,sans-serif;margin:0 0 3mm}
ol.use{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
ol.use li{background:#F4F2ED;border-radius:8px;padding:5mm;font-size:11pt}
ol.use li b{display:block;font:700 18pt Unbounded,sans-serif;color:#1A7AA3;margin-bottom:1mm}
table{width:100%;border-collapse:collapse;font-size:10.5pt}
.ex td{border-bottom:1px solid #e2dfd8;padding:3.2mm 2mm;vertical-align:top}
.ex td:first-child{width:32%;font-weight:600;color:#1A7AA3}
.tip{background:#111214;color:#fff;border-radius:8px;padding:5mm 6mm;font-size:11pt}
.tip b{color:#E2A811;font:600 8pt Unbounded,sans-serif;letter-spacing:.12em;text-transform:uppercase;margin-inline-end:3mm}
.ft{padding:5mm 14mm 8mm;display:flex;justify-content:space-between;font-size:8pt;color:#6b6f76;border-top:1px solid #e2dfd8;margin:0 14mm;padding-inline:0}
.ft i{font:600 8pt Unbounded,sans-serif;font-style:normal;color:#111214;direction:ltr}
.hd2{background:#F4F2ED;padding:9mm 14mm 6mm;border-bottom:3px solid #E2A811}
.hd2 .top{color:#6b6f76}.hd2 .top b{color:#111214}
.hd2 h1{font-size:15pt;margin:4mm 0 0}
.f{display:grid;gap:1mm}.f label{font-weight:600;font-size:9.5pt}
.f .ln{border-bottom:1px solid #b9b5ac;height:8.6mm}
.grid td,.grid th{border:1px solid #cfcbc2;padding:2mm;height:10.5mm;text-align:start;vertical-align:top}
.grid th{background:#111214;color:#fff;font-weight:600;font-size:9pt}
.ck{list-style:none;margin:0;padding:0;display:grid;gap:2.2mm}
.ck li{display:flex;gap:3mm;align-items:flex-start;font-size:11pt}
.ck li::before{content:"";flex:none;width:4mm;height:4mm;border:1.5px solid #111214;border-radius:1mm;margin-top:.6mm}
.fl{display:grid;gap:2mm}
.fl .end{border:2px solid #111214;border-radius:8px;padding:2.5mm 4mm;font-weight:600;min-height:12mm}
.fl .row{display:grid;grid-template-columns:10mm 1fr 34mm 30mm;gap:2mm;align-items:stretch}
.fl .row>div{border:1px solid #cfcbc2;border-radius:6px;padding:1.5mm 3mm;font-size:8pt;color:#6b6f76;min-height:17mm}
.fl .row .n{border:0;background:#1A7AA3;color:#fff;font:700 10pt Unbounded,sans-serif;display:grid;place-items:center}
.fl .row .w{border-style:dashed;border-color:#E2A811}
'''
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700&family=Readex+Pro:wght@400;500;600&family=Unbounded:wght@500;600;700&display=swap" rel="stylesheet">'


def lines(n): return ''.join('<div class="ln"></div>' for _ in range(n))


def grid(cols, n, widths=None):
    hd = ''.join(f'<th>{e(c)}</th>' for c in cols)
    return f'<table class="grid"><tr>{hd}</tr>' + ''.join('<tr>' + '<td></td>' * len(cols) + '</tr>' for _ in range(n)) + '</table>'


def worksheet(ws):
    k = ws['kind']; out = ''
    if k == 'fields':
        out += ''.join(f'<div class="f"><label>{e(l)}</label>{lines(n)}</div>' for l, n in ws['items'])
    if k == 'check':
        g = ws['groups'][0]
        out += f'<div><h2>{e(g[0])}</h2><ul class="ck">' + ''.join(f'<li>{e(x)}</li>' for x in g[1]) + '</ul></div>'
        out += f'<div><h2>{e(ws["groups"][1][0])}</h2>'
    if 'table' in ws:
        out += grid(ws['table'], ws['rows'])
    if k == 'check': out += '</div>'
    if k == 'days':
        hd = ''.join(f'<th>{e(c)}</th>' for c in ws['cols'])
        out += f'<table class="grid"><tr>{hd}</tr>' + ''.join(f'<tr><td style="width:30mm;font-weight:600;height:27mm">{e(d)}</td><td></td><td style="width:62mm"></td><td style="width:24mm"></td><td style="width:12mm"></td></tr>' for d in ws['days']) + '</table>'
    if k == 'flow':
        rows = ''.join(f'<div class="row"><div class="n">{i+1}</div><div>{e(ws["step"])}</div><div>{e(ws["who"])}</div><div class="w">{e(ws["wait"])}</div></div>' for i in range(ws['n']))
        out += f'<div class="fl"><div class="end">{e(ws["start"])}:</div>{rows}<div class="end">{e(ws["done"])}:</div></div>'
    if 'after' in ws:
        h, items = ws['after']
        out += f'<div><h2>{e(h)}</h2>' + ''.join(f'<div class="f"><label>{e(x)}</label>{lines(1)}</div>' for x in items) + '</div>'
    return out


def pdf_html(item, lang, n):
    c = item[lang]; U = UI[lang]; rtl = lang == 'ar'
    top = f'<div class="top"><b>OOS<i class="d">.</i></b><span>{e(U["kit"])} · <span class="no">{n:02d}</span></span></div>'
    use = ''.join(f'<li><b>{i+1}</b>{e(x)}</li>' for i, x in enumerate(c['use']))
    ex = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td></tr>' for a, b in c['ex'])
    ft = f'<div class="ft"><span>{e(U["foot"])}</span><i>{U["slg"]}</i></div>'
    p1 = f'''<section class="pg"><div class="hd">{top}<h1>{e(c["t"])}<i class="d">.</i></h1><p class="line">{e(c["line"])}</p></div>
<div class="bd"><div class="why">{e(c["why"])}</div><div><h2>{e(U["how"])}</h2><ol class="use">{use}</ol></div>
<div><h2>{e(c["ex_h"])}</h2><table class="ex">{ex}</table></div><div class="tip"><b>{e(U["tip"])}</b>{e(c["tip"])}</div>
<p style="margin:0;font-size:9pt;color:#6b6f76">{e(U["help"])}</p></div>{ft}</section>'''
    p2 = f'''<section class="pg"><div class="hd2">{top}<h1>{e(c["ws_h"])}</h1></div><div class="bd" style="gap:5mm">{worksheet(c["ws"])}</div>{ft}</section>'''
    return f'<!doctype html><html lang="{lang}" dir="{"rtl" if rtl else "ltr"}"><head><meta charset="utf-8">{FONTS}<style>{CSS}</style></head><body>{p1}{p2}</body></html>'


# ---------------- Excel ----------------
INK = '111214'; SOFT = 'F4F2ED'; OCEAN = '1A7AA3'; GOLD = 'E2A811'
thin = Side(style='thin', color='CFCBC2'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
F = lambda **k: Font(name='Calibri', **k)


def head_block(ws, c, U, n, width):
    ws.sheet_view.showGridLines = False
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=width)
    ws.cell(1, 1, f'OOS.  {U["kit"]} · {n:02d}').font = F(bold=True, color='FFFFFF', size=10)
    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=width)
    ws.cell(2, 1, c['t'] + '.').font = F(bold=True, color='FFFFFF', size=18)
    ws.merge_cells(start_row=3, start_column=1, end_row=3, end_column=width)
    ws.cell(3, 1, c['line']).font = F(color='C9CCD1', size=11)
    for r in (1, 2, 3):
        for col in range(1, width + 1): ws.cell(r, col).fill = PatternFill('solid', fgColor=INK)
    ws.row_dimensions[2].height = 30
    ws.merge_cells(start_row=4, start_column=1, end_row=4, end_column=width)
    ws.cell(4, 1, U['how'] + ':  ' + '   '.join(f'{i+1}. {x}' for i, x in enumerate(c['use']))).font = F(size=10, color='333333')
    ws.cell(4, 1).alignment = Alignment(wrap_text=True, vertical='center'); ws.row_dimensions[4].height = 48
    for col in range(1, width + 1): ws.cell(4, col).fill = PatternFill('solid', fgColor=SOFT)


def header_row(ws, r, cols):
    for i, h in enumerate(cols, 1):
        x = ws.cell(r, i, h); x.font = F(bold=True, color='FFFFFF'); x.fill = PatternFill('solid', fgColor=OCEAN)
        x.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center'); x.border = BOX
    ws.row_dimensions[r].height = 32


def foot(ws, r, U, width):
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=width)
    ws.cell(r, 1, U['foot'] + '   ·   ' + U['help']).font = F(size=9, color='6B6F76')


def body_cells(ws, r0, n, width, wrap_cols=()):
    for r in range(r0, r0 + n):
        ws.row_dimensions[r].height = 30
        for c in range(1, width + 1):
            x = ws.cell(r, c); x.border = BOX; x.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center' if c not in wrap_cols else None)


def xlsx(item, lang, n):
    c = item[lang]; U = UI[lang]; wb = Workbook(); ws = wb.active; ws.title = c.get('sheet', 'Sheet')[:31]
    if lang == 'ar': ws.sheet_view.rightToLeft = True
    s = item['slug']
    if s in ('decision-map', 'risk-register', 'money-leaks'):
        cols = c['cols']; W = len(cols); head_block(ws, c, U, n, W); header_row(ws, 6, cols)
        N = 15 if s != 'money-leaks' else 5
        body_cells(ws, 7, N, W, wrap_cols=(2, 3, 6, 8) if s != 'money-leaks' else (2, 3, 6))
        for i in range(N):
            r = 7 + i; ws.cell(r, 1, i + 1)
            if i < len(c['rows']):
                row = c['rows'][i]
                if s == 'money-leaks':
                    ws.cell(r, 2, row[0]); ws.cell(r, 3, row[1]); ws.cell(r, 6, row[2])
                else:
                    for j, v in enumerate(row):
                        if v is not None: ws.cell(r, 2 + j, v)
            if s == 'risk-register':
                ws.cell(r, 6, f'=IF(AND(D{r}<>"",E{r}<>""),D{r}*E{r},"")').font = F(bold=True)
            if s == 'money-leaks':
                ws.cell(r, 5, f'=IF(D{r}="","",D{r}*12)').font = F(bold=True); ws.cell(r, 4).number_format = '#,##0'; ws.cell(r, 5).number_format = '#,##0'
        widths = {'decision-map': [5, 30, 20, 18, 16, 30, 14], 'risk-register': [5, 30, 30, 11, 11, 9, 16, 32, 12, 13], 'money-leaks': [5, 28, 38, 16, 14, 36, 14, 9]}[s]
        for i, w in enumerate(widths, 1): ws.column_dimensions[CL(i)].width = w
        last = 7 + N - 1
        if s == 'risk-register':
            dv = DataValidation(type='whole', operator='between', formula1='1', formula2='3', allow_blank=True); ws.add_data_validation(dv); dv.add(f'D7:E{last}')
            st = DataValidation(type='list', formula1='"' + ','.join(c['status']) + '"', allow_blank=True); ws.add_data_validation(st); st.add(f'J7:J{last}')
            rng = f'F7:F{last}'
            ws.conditional_formatting.add(rng, CellIsRule(operator='greaterThanOrEqual', formula=['6'], fill=PatternFill('solid', fgColor='F4B6AE')))
            ws.conditional_formatting.add(rng, CellIsRule(operator='between', formula=['3', '5'], fill=PatternFill('solid', fgColor='F7DF9A')))
            ws.conditional_formatting.add(rng, CellIsRule(operator='between', formula=['1', '2'], fill=PatternFill('solid', fgColor='BFDCEA')))
            key = {'en': 'Score 6 or 9: act this month.  3 to 5: plan it.  1 or 2: watch it.', 'ar': 'النتيجة 6 أو 9: تصرّفوا هالشهر.  3 لـ 5: خطّطوا.  1 أو 2: راقبوا.'}[lang]
            ws.merge_cells(start_row=last + 2, start_column=1, end_row=last + 2, end_column=W); ws.cell(last + 2, 1, key).font = F(bold=True)
            foot(ws, last + 4, U, W)
        elif s == 'money-leaks':
            t = last + 1; ws.cell(t, 2, c['total']).font = F(bold=True)
            ws.cell(t, 4, f'=SUM(D7:D{last})'); ws.cell(t, 5, f'=SUM(E7:E{last})')
            for col in range(1, W + 1):
                x = ws.cell(t, col); x.fill = PatternFill('solid', fgColor=GOLD); x.font = F(bold=True); x.border = BOX; x.number_format = '#,##0'
            dv = DataValidation(type='list', formula1='"' + ','.join(c['done']) + '"', allow_blank=True); ws.add_data_validation(dv); dv.add(f'H7:H{last}')
            dn = DataValidation(type='decimal', operator='greaterThanOrEqual', formula1='0', allow_blank=True); ws.add_data_validation(dn); dn.add(f'D7:D{last}')
            ws.conditional_formatting.add(f'E7:E{last}', FormulaRule(formula=[f'AND(E7<>"",E7=MAX($E$7:$E${last}),E7>0)'], fill=PatternFill('solid', fgColor='F4B6AE'), font=Font(bold=True)))
            foot(ws, t + 2, U, W)
        else:
            foot(ws, last + 2, U, W)
        ws.freeze_panes = 'A7'
    elif s == 'monthly-report':
        W = 14; head_block(ws, c, U, n, W)
        header_row(ws, 6, [''] + c['m'] + [''])
        ws.cell(6, 1).value = {'en': 'Number', 'ar': 'الرقم'}[lang]; ws.cell(6, 14).value = {'en': 'Why it matters', 'ar': 'ليش مهم'}[lang]
        r = 7
        for k, (nm, why) in enumerate(zip(c['nums'], c['why'])):
            ws.cell(r, 1, nm).font = F(bold=True); ws.cell(r, 14, why).font = F(color='6B6F76', size=9)
            ws.cell(r + 1, 1, c['chg']).font = F(color='6B6F76', size=9)
            for m in range(2, 14):
                L = CL(m); x = ws.cell(r, m); x.number_format = '#,##0'; x.border = BOX
                y = ws.cell(r + 1, m); y.border = BOX; y.number_format = '0%'; y.font = F(size=9)
                if m > 2:
                    P = CL(m - 1); y.value = f'=IF(OR({L}{r}="",{P}{r}="",{P}{r}=0),"",({L}{r}-{P}{r})/ABS({P}{r}))'
                    ws.conditional_formatting.add(f'{L}{r + 1}', FormulaRule(formula=[f'AND({L}{r + 1}<>"",ABS({L}{r + 1})>0.1)'], fill=PatternFill('solid', fgColor='F7DF9A'), font=Font(bold=True)))
            ws.cell(r, 1).border = BOX; ws.cell(r + 1, 1).border = BOX
            ws.cell(r, 14).alignment = Alignment(wrap_text=True); r += 2
        ws.cell(r + 1, 1, c['note']).font = F(bold=True)
        for m in range(2, 14):
            x = ws.cell(r + 1, m); x.border = BOX; x.alignment = Alignment(wrap_text=True, vertical='top')
        ws.row_dimensions[r + 1].height = 60
        ws.column_dimensions['A'].width = 34; ws.column_dimensions['N'].width = 30
        for m in range(2, 14): ws.column_dimensions[CL(m)].width = 11
        foot(ws, r + 3, U, W); ws.freeze_panes = 'B7'
    p = os.path.join(OUT, f'{s}-{lang}.xlsx'); wb.save(p); return p


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'zip':
        for lang in ('en', 'ar'):
            z = os.path.join(OUT, f'oos-starter-kit-{lang}.zip')
            with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
                for n, it in enumerate(KIT, 1):
                    f = f'{it["slug"]}-{lang}.{it["type"]}'; zf.write(os.path.join(OUT, f), f'{n:02d}-{f}')
            print('zip', z)
        return
    for n, it in enumerate(KIT, 1):
        for lang in ('en', 'ar'):
            if it['type'] == 'pdf':
                open(os.path.join(HT, f'{it["slug"]}-{lang}.html'), 'w').write(pdf_html(it, lang, n))
            else:
                xlsx(it, lang, n)
    print('built html and xlsx')


if __name__ == '__main__':
    main()
