#!/usr/bin/env python3
"""Sinh data/decks.js và img/ cho app học sản phẩm nhãn khoa MANI.

Chỉ đọc phần dữ liệu ĐÃ CÔNG KHAI trên MMH Wiki trong kho mmh-library:
  wiki/nguon/dao-nhan-khoa.json, chi-nhan-khoa.json, vi-phau-nhan-khoa.json,
  wiki/nguon/glossary-nhan-khoa.md, bảng mã chỉ khâu (CSV catalogue VN),
  ảnh wiki/public/img/dao, wiki/public/img/chi.
Không đọc bảng giá, tài liệu Confidential, nhãn bao bì hay số liệu nội bộ.

Chạy:  python3 -I tools/build_data.py /đường/dẫn/mmh-library
"""
import csv, json, re, shutil, sys
from pathlib import Path

if len(sys.argv) != 2:
    sys.exit("Cách dùng: python3 -I tools/build_data.py <thư mục mmh-library>")
LIB = Path(sys.argv[1]).resolve()
OUT = Path(__file__).resolve().parent.parent
NG = LIB / "wiki" / "nguon"
IMG_SRC = LIB / "wiki" / "public" / "img"
CSV = LIB / "Ophthalmic product" / "Ophthalmic Sutures document" / "Bảng mã chỉ khâu nhãn khoa (catalogue VN 2025-08).csv"

dao = json.loads((NG / "dao-nhan-khoa.json").read_text(encoding="utf-8"))
chi = json.loads((NG / "chi-nhan-khoa.json").read_text(encoding="utf-8"))
vp = json.loads((NG / "vi-phau-nhan-khoa.json").read_text(encoding="utf-8"))

images = set()

def img(folder, name):
    if not name:
        return None
    p = IMG_SRC / folder / f"{name}.webp"
    if not p.exists():
        return None
    images.add((folder, name))
    return f"img/{folder}/{name}.webp"

decks = []

def deck(id_, title, group, desc, cards, q, rq):
    """q: câu hỏi mặt trước → mặt sau; rq: câu hỏi ngược (None nếu không hỏi ngược)."""
    # Thẻ trùng mặt sau vẫn giữ cho flashcard; app không hỏi ngược và không lấy làm đáp án nhiễu cho các thẻ này
    out = [c for c in cards if c["front"] and c["back"]]
    decks.append({"id": id_, "title": title, "group": group, "desc": desc, "q": q, "rq": rq, "cards": out})

fam = {f["id"]: f for f in dao["families"]}

# 1. Nhóm dao: mã → tên
deck("dao-ma", "Mã nhóm dao", "Dao nhãn khoa",
     "Tiền tố mã của 9 nhóm dao phẫu thuật nhãn khoa MANI.",
     [{"front": f["pre"], "back": f"{f['vi']} ({f['en']})",
       "detail": f"Ứng dụng: {f['app']}. Màu cán: {f['colorName']}. {f['lede']}",
       "img": img("dao", f["img"]), "color": f["color"]} for f in dao["families"]],
     "Mã {front} là nhóm dao nào?", "Nhóm {back} có tiền tố mã nào?")

# 2. Ứng dụng của nhóm dao
deck("dao-ungdung", "Ứng dụng của dao", "Dao nhãn khoa",
     "Mỗi nhóm dao dùng để rạch hoặc chọc ở đâu.",
     [{"front": f"{f['vi']} · {f['pre']}", "back": f["app"], "detail": f["lede"],
       "img": img("dao", f["img"]), "color": f["color"]} for f in dao["families"]],
     "{front} dùng để làm gì?", "Nhóm dao nào dùng để: {back}?")

# 3. Màu cán
deck("dao-mau", "Màu cán dao", "Dao nhãn khoa",
     "Cán dao được mã hoá màu theo nhóm.",
     [{"front": f"{f['vi']} · {f['pre']}", "back": f"Cán màu {f['colorName'].lower()}",
       "detail": f"Ứng dụng: {f['app']}.", "img": img("dao", f["img"]), "color": f["color"]}
      for f in dao["families"]],
     "{front} có màu cán gì?", None)

# 4. Biến thể dao (SH, SK, AB...)
cards = []
for f in dao["families"]:
    for v in f.get("variants", []):
        k = v["k"]
        code = k if k.startswith("M") else f"{f['pre'].split(' ')[0]}-{k}"
        cards.append({"front": code, "back": f"{f['vi']}: {v['vi']}",
                      "detail": f"Dải cỡ: {v.get('range', '')}. {v.get('text', '')}".strip(),
                      "img": img("dao", f["img"]), "color": f["color"]})
deck("dao-bienthe", "Biến thể dao", "Dao nhãn khoa",
     "Hậu tố mã: đầu ngắn, an toàn, lưỡi cong, có vạch…", cards,
     "Mã {front} là loại dao nào?", "Loại {back} có mã nào?")

# 5. Chọn dao theo bước phẫu thuật
cards = []
for p in dao["procedures"]:
    for s in p["steps"]:
        names = " · ".join(f"{fam[x]['vi']} ({fam[x]['pre'].split(' ')[0]})" for x in s["f"] if x in fam)
        cards.append({"front": f"{p['vi']}: {s['t']}", "back": names,
                      "detail": f"Mã gợi ý: {s['codes']}. {s['why']}"})
deck("dao-buoc", "Chọn dao theo bước mổ", "Dao nhãn khoa",
     "Bước nào của ca mổ dùng nhóm dao nào.", cards,
     "{front}: dùng dao nào?", None)

# 6. Kiểu đầu kim
deck("kim-dau", "Kiểu đầu kim", "Chỉ khâu nhãn khoa",
     "Mã chữ kiểu đầu kim Z, R, X, P, T, OV, Y, V.",
     [{"front": n["k"], "back": f"{n['vi']} ({n['en']})",
       "detail": f"Mô dùng: {n['tissue']}. {n['desc']}", "img": img("chi", f"tip-{n['k']}")}
      for n in chi["needles"]],
     "Mã đầu kim {front} là kim gì?", "{back} có mã chữ nào?")

# 7. Độ cong kim
deck("kim-cong", "Độ cong kim", "Chỉ khâu nhãn khoa",
     "Mã chữ độ cong K, I, E, G, H, B, S.",
     [{"front": c["k"], "back": f"{c['frac']} ({c['deg']}°)", "detail": c["use"]} for c in chi["curves"]],
     "Mã độ cong {front} là bao nhiêu?", "Độ cong {back} có mã chữ nào?")

# 8. Loại chỉ
deck("chi-loai", "Loại chỉ khâu", "Chỉ khâu nhãn khoa",
     "6 loại chỉ: tự tiêu hay không, cấu trúc sợi.",
     [{"front": m["vi"],
       "back": ("Tự tiêu" if m["abs"] else "Không tự tiêu") + " · " + m["struct"].split(":")[0],
       "detail": f"{m['lede']} Màu chỉ: {m['color']}. Màu nhãn hộp: {m['label']}. Dùng: " + "; ".join(m.get("uses", [])),
       "img": img("chi", m.get("img")), "color": m.get("labelHex")} for m in chi["materials"]],
     "{front} có đặc điểm gì?", None)

# 9. Màu nhãn hộp chỉ
deck("chi-nhan", "Màu nhãn hộp chỉ", "Chỉ khâu nhãn khoa",
     "Nhận biết loại chỉ qua màu nhãn trên hộp.",
     [{"front": m["vi"], "back": f"Nhãn màu {m['label'].lower()}", "detail": m["lede"],
       "img": img("chi", m.get("img")), "color": m.get("labelHex")} for m in chi["materials"]],
     "Hộp {front} có nhãn màu gì?", "{back}: loại chỉ nào?")

# 10. Chọn chỉ theo phẫu thuật
deck("chi-phauthuat", "Chọn chỉ theo phẫu thuật", "Chỉ khâu nhãn khoa",
     "13 phẫu thuật và mã chỉ gợi ý.",
     [{"front": p["vi"], "back": " · ".join(c[0] for c in p["codes"][:4]),
       "detail": p["lede"] + " " + " | ".join(p["points"]), "img": img("chi", p.get("photo"))}
      for p in chi["procedures"]],
     "Phẫu thuật {front}: dùng mã chỉ nào?", "Các mã {back} dùng cho phẫu thuật nào?")

# 11. Đọc mã chỉ (các mã gợi ý trong 13 phẫu thuật)
rows = {r["Mã đặt hàng"].strip(): r for r in csv.DictReader(CSV.open(encoding="utf-8-sig"))}
used = []
for p in chi["procedures"]:
    for c in p["codes"]:
        if c[0] in rows and c[0] not in used:
            used.append(c[0])
cards = []
for code in used:
    r = rows[code]
    cards.append({"front": code,
                  "back": f"{r['Cỡ chỉ (USP)']} {r['Loại chỉ'].split(',')[0]} · {r['Kiểu đầu kim']} {r['Chiều dài kim']}",
                  "detail": f"Ứng dụng: {r['Ứng dụng chính']}. Độ cong: {r['Độ cong']}. Mã kim: {r['Mã kim']}. Chiều dài chỉ: {r['Chiều dài chỉ']}."})
deck("chi-ma", "Đọc mã chỉ khâu", "Chỉ khâu nhãn khoa",
     f"{len(cards)} mã chỉ hay dùng nhất (mã gợi ý theo phẫu thuật).", cards,
     "Mã chỉ {front} là gì?", "Mã nào là {back}?")

# 12. Kìm vi phẫu + móc mở vùng bè
def tip_name(t):
    t = t.split(" (")[0]
    return t if t.isupper() else t.lower()

f = vp["forceps"]; lines = f["lines"]; tips = f["tips"]
cards = []
for code in f["codes"]:
    m = re.match(r"M(SQ|RD|IL)(\d\d)(A28)?$", code)
    if not m:
        continue
    line = lines.get(m.group(3) or "", {})
    cards.append({"front": code,
                  "back": f"Đầu kìm {tip_name(tips[m.group(1)][0])} · {m.group(2)}G · {line.get('short', '')} {line.get('shaft', '')}",
                  "detail": f"{f['name']}: {line.get('vi', '')}, thân kìm {line.get('shaft', '')}, dùng cho {line.get('eye', '')}. Quy cách {f['pack']}."})
h = vp["hook"]
for c in h["codes"]:
    cards.append({"front": c["code"], "back": f"{h['name']} · thân móc {c['hook']}",
                  "detail": f"{h['en']}. Tổng chiều dài {c['total']}. Quy cách {c['pack']}."})
deck("vi-phau", "Kìm vi phẫu & móc mở vùng bè", "Dụng cụ vi phẫu",
     "Đọc mã: M + dạng đầu kìm (SQ vuông, RD tròn, IL ILM) + gauge (25, 27) + A28 (Wide Grip 28 mm); không hậu tố là Slim Grip 33 mm.",
     cards, "Mã {front} là dụng cụ gì?", "Mã nào là {back}?")

# 13. Thuật ngữ dao & chỉ
cards = [{"front": t["en"], "back": t["vi"], "detail": t.get("d", ""), "tag": t.get("c")}
         for t in dao["terms"] + chi["terms"] if t.get("en")]
deck("thuatngu-sp", "Thuật ngữ dao & chỉ", "Thuật ngữ",
     "Thuật ngữ cấu tạo dao, kim, kỹ thuật khâu (Anh → Việt).", cards,
     "\"{front}\" tiếng Việt là gì?", "\"{back}\" tiếng Anh là gì?")

# 14-15. Glossary nhãn khoa: giải phẫu, bệnh lý, phẫu thuật
gl = (NG / "glossary-nhan-khoa.md").read_text(encoding="utf-8")
sections, cur = {}, None
for line in gl.splitlines():
    if line.startswith("## "):
        cur = line[3:].strip()
    mm = re.match(r"- \*\*(.+?)\*\*:\s*(.+?)(?:\s*·\s*_(.+?)_)?\s*$", line)
    if cur and mm:
        sections.setdefault(cur, []).append({"front": mm.group(1).strip(), "back": mm.group(2).strip(),
                                             "detail": (mm.group(3) or "").strip()})

def pick(*keys):
    out = []
    for name, items in sections.items():
        if any(k.lower() in name.lower() for k in keys):
            out += items
    return out

deck("gl-giaiphau", "Giải phẫu & bệnh lý mắt", "Thuật ngữ",
     "Cấu trúc giải phẫu và tình trạng bệnh lý (Anh → Việt).", pick("ANATOMICAL", "PATHOLOGICAL"),
     "\"{front}\" tiếng Việt là gì?", "\"{back}\" tiếng Anh là gì?")
deck("gl-phauthuat", "Tên phẫu thuật nhãn khoa", "Thuật ngữ",
     "Kỹ thuật phẫu thuật và tên phẫu thuật trong danh mục (Anh → Việt).",
     pick("SURGICAL TECHNIQUES", "G1."),
     "\"{front}\" tiếng Việt là gì?", "\"{back}\" tiếng Anh là gì?")

for d in decks:
    assert len({c["back"] for c in d["cards"]}) >= 4, f"Bộ {d['id']} cần ít nhất 4 thẻ để làm quiz ({len(d['cards'])})"

# Ghi dữ liệu + chép ảnh
(OUT / "data").mkdir(exist_ok=True)
meta = {"updated": max(dao["meta"]["updated"], chi["meta"]["updated"], vp["updated"]),
        "source": "MMH Wiki (phần dữ liệu công khai của MMH Library)"}
(OUT / "data" / "decks.js").write_text(
    "// Tệp sinh tự động bởi tools/build_data.py. Không sửa tay.\n"
    f"window.MANI_META = {json.dumps(meta, ensure_ascii=False)};\n"
    f"window.MANI_DECKS = {json.dumps(decks, ensure_ascii=False, indent=1)};\n", encoding="utf-8")
if (OUT / "img").exists():
    shutil.rmtree(OUT / "img")
for folder, name in sorted(images):
    dst = OUT / "img" / folder
    dst.mkdir(parents=True, exist_ok=True)
    shutil.copy2(IMG_SRC / folder / f"{name}.webp", dst / f"{name}.webp")

total = sum(len(d["cards"]) for d in decks)
print(f"{len(decks)} bộ thẻ, {total} thẻ, {len(images)} ảnh")
for d in decks:
    print(f"  {d['id']:<14} {len(d['cards']):>4}  {d['title']}")
