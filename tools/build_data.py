#!/usr/bin/env python3
"""Sinh data/decks.js và img/ cho app học sản phẩm nhãn khoa MANI.

Chỉ đọc phần dữ liệu ĐÃ CÔNG KHAI trên MMH Wiki trong kho mmh-library:
  wiki/nguon/dao-nhan-khoa.json, chi-nhan-khoa.json, vi-phau-nhan-khoa.json, eyeless.json,
  wiki/nguon/glossary-nhan-khoa.md, bảng mã chỉ khâu (CSV catalogue VN),
  ảnh wiki/public/img/dao, wiki/public/img/chi, wiki/public/img/eyeless.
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
eye = json.loads((NG / "eyeless.json").read_text(encoding="utf-8"))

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

def deck(id_, title, group, desc, cards, q, rq, code=False, pic=None, pic_label="back", tf=None):
    """q: câu hỏi mặt trước → mặt sau; rq: câu hỏi ngược (None nếu không hỏi ngược).
    code: mặt trước là mã, cho phép bài "Gõ mã".
    pic: câu hỏi cho bài "Nhìn hình đoán" (chỉ khi ảnh của mỗi thẻ là riêng); pic_label: front | back | both.
    tf: mẫu câu cho bài "Đúng / Sai", mặc định "{front}: {back}"."""
    # Thẻ trùng mặt sau vẫn giữ cho flashcard; app không hỏi ngược và không lấy làm đáp án nhiễu cho các thẻ này
    out = [c for c in cards if c["front"] and c["back"]]
    d = {"id": id_, "title": title, "group": group, "desc": desc, "q": q, "rq": rq, "cards": out}
    if code:
        d["code"] = True
    if pic:
        imgs = [c.get("img") for c in out if c.get("img")]
        assert len(imgs) == len(set(imgs)) and len(imgs) >= 4, f"Bộ {id_}: ảnh phải riêng cho từng thẻ"
        d["pic"] = pic; d["picLabel"] = pic_label
    if tf:
        d["tf"] = tf
    decks.append(d)

fam = {f["id"]: f for f in dao["families"]}

# 1. Nhóm dao: mã → tên
deck("dao-ma", "Mã nhóm dao", "Dao nhãn khoa",
     "Tiền tố mã của 9 nhóm dao phẫu thuật nhãn khoa MANI.",
     [{"front": f["pre"], "back": f"{f['vi']} ({f['en']})",
       "detail": f"Ứng dụng: {f['app']}. Màu cán: {f['colorName']}. {f['lede']}",
       "img": img("dao", f["img"]), "color": f["color"]} for f in dao["families"]],
     "Mã {front} là nhóm dao nào?", "Nhóm {back} có tiền tố mã nào?",
     code=True, pic="Đây là nhóm dao nào?", tf="Tiền tố mã {front} là {back}")

# 2. Ứng dụng của nhóm dao
deck("dao-ungdung", "Ứng dụng của dao", "Dao nhãn khoa",
     "Mỗi nhóm dao dùng để rạch hoặc chọc ở đâu.",
     [{"front": f"{f['vi']} · {f['pre']}", "back": f["app"], "detail": f["lede"],
       "img": img("dao", f["img"]), "color": f["color"]} for f in dao["families"]],
     "{front} dùng để làm gì?", "Nhóm dao nào dùng để: {back}?", tf="{front} dùng để: {back}")

# 3. Màu cán
deck("dao-mau", "Màu cán dao", "Dao nhãn khoa",
     "Cán dao được mã hoá màu theo nhóm.",
     [{"front": f"{f['vi']} · {f['pre']}", "back": f"Cán màu {f['colorName'].lower()}",
       "detail": f"Ứng dụng: {f['app']}.", "img": img("dao", f["img"]), "color": f["color"]}
      for f in dao["families"]],
     "{front} có màu cán gì?", None, tf="{front}: {back}")

# 3b. Nhớ dao (theo slide "Dao phẫu thuật nhãn khoa: chín dòng dao, nhận biết bằng màu cán"):
#     nhìn lưỡi dao → chọn màu cán, gõ tên dao, gõ chức năng chính; phần đầu mỗi ô đã gợi ý sẵn
FAM = {f["id"]: f for f in dao["families"]}
RECALL = [  # (nhóm, ảnh lưỡi, ảnh dao, gợi ý tên, phần cần gõ, gợi ý chức năng, phần cần gõ)
    ("msl", "msl-blade", "msl-knife", "Dao", "rạch MSL", "Đường rạch", "chính Phaco"),
    ("mst", "mst-blade", "mst-knife", "Dao", "thẳng MST", "Rãnh", "củng mạc, cổng bên"),
    ("msp", "msp-blade", "msp-knife", "Dao", "tạo cổng bên MSP", "Cổng", "1,0 mm"),
    ("mcu", "mcu-blade", "mcu-knife", "Dao", "lưỡi liềm MCU", "Đường hầm", "củng mạc"),
    ("mrs", "mrs-blade", "mrs-knife", "Dao", "rạch R MRS", "Mở rộng", "đặt IOL"),
    ("mvr", "mvr-blade", "mvr-knife", "Dao", "MVR, MPK", "Cổng", "củng mạc"),
    ("mgl", "mgl-blade", "mgl-knife", "Dao", "golf MGL", "Vạt", "củng mạc, mộng thịt"),
    ("mlr", "mlr-blade", "mlr-knife", "Dao", "LRI, tạo rãnh", "Độ sâu", "cố định"),
]
deck("dao-nho", "Nhớ dao: hình, tên, màu, chức năng", "Dao nhãn khoa",
     "Nhìn lưỡi dao, nhớ màu cán, tên dao và chức năng chính.",
     [{"front": f"{nh} {nm}", "back": f"{fh} {fn}",
       "detail": f"Cán màu {FAM[fid]['colorName'].lower()}. {FAM[fid]['app']}.",
       "img": img("dao", bl) or img("dao", FAM[fid]["img"]), "img2": img("dao", kn) or img("dao", FAM[fid]["img"]),
       "recall": {"nh": nh, "nm": nm, "fh": fh, "fn": fn, "color": FAM[fid]["colorName"], "hex": FAM[fid]["color"]}}
      for fid, bl, kn, nh, nm, fh, fn in RECALL],
     "{front} dùng để làm gì?", "Dao nào dùng cho: {back}?", tf="{front}: {back}")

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
     "Mã {front} là loại dao nào?", "Loại {back} có mã nào?", code=True)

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
     "Mã đầu kim {front} là kim gì?", "{back} có mã chữ nào?",
     code=True, pic="Đầu kim trong hình là kiểu nào?", pic_label="both", tf="Mã đầu kim {front} là {back}")

# 7. Độ cong kim
deck("kim-cong", "Độ cong kim", "Chỉ khâu nhãn khoa",
     "Mã chữ độ cong K, I, E, G, H, B, S.",
     [{"front": c["k"], "back": f"{c['frac']} ({c['deg']}°)" if c.get("deg") else c["frac"], "detail": c["use"]} for c in chi["curves"]],
     "Mã độ cong {front} là bao nhiêu?", "Độ cong {back} có mã chữ nào?", code=True, tf="Mã độ cong {front} là {back}")

# 8. Loại chỉ
deck("chi-loai", "Loại chỉ khâu", "Chỉ khâu nhãn khoa",
     "6 loại chỉ: tự tiêu hay không, cấu trúc sợi.",
     [{"front": m["vi"],
       "back": ("Tự tiêu" if m["abs"] else "Không tự tiêu") + " · " + m["struct"].split(":")[0],
       "detail": f"{m['lede']} Màu chỉ: {m['color']}. Màu nhãn hộp: {m['label']}. Dùng: " + "; ".join(m.get("uses", [])),
       "img": img("chi", m.get("img")), "color": m.get("labelHex")} for m in chi["materials"]],
     "{front} có đặc điểm gì?", None, pic="Đây là loại chỉ nào?", pic_label="front")

# 9. Màu nhãn hộp chỉ
deck("chi-nhan", "Màu nhãn hộp chỉ", "Chỉ khâu nhãn khoa",
     "Nhận biết loại chỉ qua màu nhãn trên hộp.",
     [{"front": m["vi"], "back": f"Nhãn màu {m['label'].lower()}", "detail": m["lede"],
       "img": img("chi", m.get("img")), "color": m.get("labelHex")} for m in chi["materials"]],
     "Hộp {front} có nhãn màu gì?", "{back}: loại chỉ nào?")

# 9b. Mã dao chi tiết (từng mã đặt hàng trong 9 nhóm)
DIM = {x["k"]: x["vi"] for x in dao["dims"]}
cards = []
for f in dao["families"]:
    for row in f["codes"]:
        code, name, vals = row[0], row[1], row[2:]
        dims = ", ".join(f"{DIM.get(k, k)} {v}" + ("°" if k == "C" else " mm")
                         for k, v in zip(f["cols"], vals) if v and v != "–")
        cards.append({"front": code, "back": name,
                      "detail": f"{f['vi']} ({f['en']}), cán màu {f['colorName'].lower()}. " + (dims + "." if dims else ""),
                      "color": f["color"]})
deck("dao-sku", "Mã dao chi tiết", "Dao nhãn khoa",
     f"{len(cards)} mã đặt hàng của 9 nhóm dao, kèm kích thước lưỡi.", cards,
     "Mã {front} là dao gì?", "Mã nào là {back}?", code=True)

# 9c. Thông số kỹ thuật chung của dao + ký hiệu kích thước
cards = [{"front": c["k"], "back": c["v"]} for c in dao["common"]]
cards += [{"front": f"Ký hiệu kích thước {x['k']}", "back": x["vi"], "detail": x.get("en", "")} for x in dao["dims"]]
deck("dao-ts", "Thông số kỹ thuật dao", "Dao nhãn khoa",
     "Thông số chung của mọi dao nhãn khoa MANI và ký hiệu kích thước trên bản vẽ.", cards,
     "{front} của dao nhãn khoa MANI?", "Thông số \"{back}\" là gì?", tf="{front}: {back}")

# 10. Chọn chỉ theo phẫu thuật
deck("chi-phauthuat", "Chọn chỉ theo phẫu thuật", "Chỉ khâu nhãn khoa",
     "13 phẫu thuật và mã chỉ gợi ý.",
     [{"front": p["vi"], "back": " · ".join(c[0] for c in p["codes"][:4]),
       "detail": p["lede"] + " " + " | ".join(p["points"]), "img": img("chi", p.get("photo"))}
      for p in chi["procedures"]],
     "Phẫu thuật {front}: dùng mã chỉ nào?", "Các mã {back} dùng cho phẫu thuật nào?",
     pic="Hình minh hoạ phẫu thuật nào?", pic_label="front")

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
     "Mã chỉ {front} là gì?", "Mã nào là {back}?", code=True)

# 11b. Bảng mã chỉ đầy đủ (toàn bộ catalogue)
cards = []
for code, r in rows.items():
    arm = ", 1 đầu kim" if r["Một đầu kim (Single-armed)"].strip() == "Có" else ""
    cards.append({"front": code,
                  "back": f"{r['Cỡ chỉ (USP)']} {r['Loại chỉ'].split(',')[0]} {r['Chiều dài chỉ']}{arm} · {r['Kiểu đầu kim']} {r['Chiều dài kim']}",
                  "detail": f"Ứng dụng: {r['Ứng dụng chính']}. Độ cong: {r['Độ cong']}. Mã kim: {r['Mã kim']}. Chiều dài chỉ: {r['Chiều dài chỉ']}."})
deck("chi-ma-all", "Bảng mã chỉ đầy đủ", "Chỉ khâu nhãn khoa",
     f"Toàn bộ {len(cards)} mã chỉ khâu nhãn khoa trong catalogue.", cards,
     "Mã chỉ {front} là gì?", "Mã nào là {back}?", code=True)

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
     cards, "Mã {front} là dụng cụ gì?", "Mã nào là {back}?", code=True)

# 12b. Ứng dụng và cách dùng dụng cụ vi phẫu (trang Kìm vi phẫu, Móc mở vùng bè trên wiki)
deck("vp-ud", "Ứng dụng & cách dùng vi phẫu", "Dụng cụ vi phẫu",
     "Kìm vi phẫu và móc mở vùng bè dùng trong ca mổ nào, thao tác và bảo quản ra sao.",
     [{"front": "Kìm vi phẫu MANI dùng trong phẫu thuật nào?",
       "back": "Phẫu thuật dịch kính, võng mạc qua hệ thống trocar (bóc màng trước võng mạc, bóc màng giới hạn trong ILM)",
       "wrong": ["Phẫu thuật Phaco tán nhuyễn thể thủy tinh", "Phẫu thuật cắt mộng thịt", "Phẫu thuật cắt bè củng giác mạc"]},
      {"front": "Đưa kìm vi phẫu vào và rút ra khỏi mắt thế nào?",
       "back": "Khi đầu kìm đóng, qua canuyn / cổng cùng gauge với kìm",
       "wrong": ["Khi đầu kìm mở để kẹp mô ngay", "Qua cổng lớn hơn kìm 2 gauge cho dễ đưa vào", "Rút ra khi đầu kìm còn đang kẹp mô"]},
      {"front": "Lưu ý khi thao tác kìm vi phẫu trong mắt?",
       "back": "Tránh chạm đầu cắt dịch kính, không ấn quá mức (gãy, cong), gỡ mô bám vào đầu kìm sớm",
       "wrong": ["Ấn mạnh để đầu kìm bám chắc mô", "Dùng đầu kìm gạt đầu cắt dịch kính sang bên", "Để mô bám lại đầu kìm tới cuối ca mới gỡ"]},
      {"front": "Kìm vi phẫu có tái sử dụng được không?",
       "back": "Không tái sử dụng, không tiệt trùng lại",
       "wrong": ["Tái sử dụng sau khi hấp tiệt trùng", "Dùng lại tối đa 5 lần", "Tái sử dụng nếu đầu kìm chưa cong"]},
      {"front": "Kìm vi phẫu làm bằng vật liệu gì?",
       "back": "Đầu kìm, thân kìm, ống gia cố bằng thép không gỉ; tay cầm bằng polyacetal",
       "wrong": ["Toàn bộ bằng titan", "Đầu kìm bằng nhựa, tay cầm bằng thép", "Thân kìm bằng nhôm, tay cầm bằng silicone"]},
      {"front": "Bảo quản kìm vi phẫu thế nào?",
       "back": "Tránh làm hỏng, thủng bao bì; không để nơi có clo, iốt, axit hoặc kiềm mạnh",
       "wrong": ["Ngâm trong dung dịch iốt để giữ vô khuẩn", "Bảo quản cùng hoá chất khử khuẩn chứa clo", "Mở bao bì sẵn để kiểm tra trước ca mổ"]},
      {"front": "Móc mở vùng bè MANI dùng cho phẫu thuật nào?",
       "back": "Phẫu thuật glôcôm: mở vùng bè (trabeculotomy) từ phía trong tiền phòng",
       "wrong": ["Phẫu thuật dịch kính, võng mạc", "Phẫu thuật Phaco", "Phẫu thuật cắt mộng thịt"]},
      {"front": "Móc mở vùng bè đưa vào mắt qua đâu?",
       "back": "Qua đường rạch cổng bên từ 1 mm, tạo bằng dao tạo cổng bên MSP",
       "wrong": ["Qua đường rạch chính 2,75 mm tạo bằng dao MSL", "Qua cổng trocar 25G tạo bằng dao MVR", "Qua vạt củng mạc tạo bằng dao MCU"]},
      {"front": "Mở vùng bè khác cắt bè củng giác mạc thế nào?",
       "back": "Mở vùng bè rạch mở vào ống Schlemm từ phía trong tiền phòng; cắt bè củng giác mạc (trabeculectomy) tạo vạt củng mạc, cắt bè rồi khâu vạt",
       "wrong": ["Hai tên gọi của cùng một phẫu thuật", "Mở vùng bè phải tạo vạt củng mạc rồi khâu lại", "Cắt bè củng giác mạc làm hoàn toàn từ phía trong tiền phòng"]}],
     "{front}", None, tf="{front} Trả lời: {back}.")

# ---------- Kim phẫu thuật Eyeless ----------
efam = {f["id"]: f for f in eye["families"]}
G = "Kim Eyeless"

def kim_img(n):
    return img("eyeless/kim", n.get("img"))

deck("eye-ma", "Mã mũi kim Eyeless", G,
     f"{len(eye['needles'])} kiểu mũi kim: mã chữ đầu tiên của mã kim.",
     [{"front": n["code"], "back": f"{n['vi']} ({n['en']})",
       "detail": " ".join(n.get("feat", [])) + (f" Dùng cho: {n['use']}" if n.get("use") else ""),
       "img": kim_img(n), "color": efam[n["fam"]]["color"]} for n in eye["needles"]],
     "Mã mũi kim {front} là kim gì?", "{back} có mã nào?",
     code=True, pic="Kiểu mũi kim trong hình là gì?", pic_label="both", tf="Mã mũi kim {front} là {back}")

deck("eye-nhom", "Nhóm mũi kim", G,
     "Xếp 27 kiểu mũi kim vào 7 nhóm: kim tròn, tròn đầu cắt, tù, tam giác ngược, tam giác, spatula, lưỡi dẹt.",
     [{"front": f"{n['vi']} ({n['code']})", "back": efam[n["fam"]]["vi"],
       "detail": efam[n["fam"]]["desc"], "img": kim_img(n), "color": efam[n["fam"]]["color"]}
      for n in eye["needles"]],
     "{front} thuộc nhóm nào?", None, tf="{front} thuộc nhóm {back}")

deck("eye-nhom-dd", "Đặc điểm nhóm kim", G,
     "Mỗi nhóm mũi kim xuyên mô thế nào, hợp với mô nào.",
     [{"front": f["vi"], "back": f["desc"].split(":")[0].split(".")[0], "detail": f["desc"], "color": f["color"]}
      for f in eye["families"]],
     "{front} có đặc điểm gì?", "Nhóm kim nào: {back}?")

# Các mã có ứng dụng ghi khác chữ nhưng cùng ý: gộp chung một thẻ
SAME_USE = {"Y": "y", "YV": "y", "B": "b", "B2": "b"}

def use_cards():
    """Gộp các kiểu kim có ứng dụng gần như trùng nhau (T/O, R/R4, Q/Q4) để quiz chỉ có 1 đáp án đúng."""
    merged = {}
    for n in eye["needles"]:
        if not n.get("use"):
            continue
        key = ",".join(n["use"].split(",")[:3]).strip().rstrip("….").lower()
        key = SAME_USE.get(n["code"], key)
        m = merged.setdefault(key, {"names": [], "use": n["use"], "feat": n.get("feat", []), "n": n})
        m["names"].append(f"{n['vi']} ({n['code']})")
    return [{"front": " / ".join(m["names"]), "back": m["use"], "detail": " ".join(m["feat"]),
             "img": kim_img(m["n"]), "color": efam[m["n"]["fam"]]["color"]} for m in merged.values()]

deck("eye-ungdung", "Ứng dụng mũi kim", G,
     "Kiểu mũi kim nào dùng cho mô, chuyên khoa nào.",
     use_cards(), "{front} dùng cho mô nào?", None)

deck("eye-cong", "Độ cong kim Eyeless", G,
     "Mã chữ độ cong S, M, K, I, E, G, H, F, L, B.",
     [{"front": c["code"],
       "back": f"{c['vi']} ({c['deg']}°)" if c["deg"] else c["vi"],
       "detail": f"Dùng cho: {c['use']}" if c.get("use") else ""} for c in eye["curves"]],
     "Mã độ cong {front} là gì?", "{back} có mã chữ nào?", code=True)

order = sorted({b["bend"] for b in eye["bodies"]}, reverse=True)
deck("eye-than", "Thân kim và độ bền uốn", G,
     "5 kiểu mặt cắt thân kim, xếp theo độ bền uốn.",
     [{"front": f"Thân {b['vi'].lower()}" + (f" (mã {b['code']})" if b["code"] else ""),
       "back": f"Độ bền uốn hạng {order.index(b['bend']) + 1}/{len(order)}",
       "detail": b["desc"] + " " + eye["bending"]["note"], "img": img("eyeless", b.get("img"))}
      for b in eye["bodies"]],
     "{front} có độ bền uốn xếp hạng mấy?", None)

ex = eye["codeExample"]
deck("eye-docma", "Đọc mã kim Eyeless", G,
     f"8 phần của mã kim, ví dụ {ex}.",
     [{"front": f"Phần {p['n']} của mã kim", "back": f"{p['vi']} ({p['en']})",
       "detail": f"{p['desc']} Ví dụ mã: {ex}."} for p in eye["codeParts"]],
     "{front} cho biết gì?", "{back} là phần thứ mấy của mã kim?")

deck("eye-chuyenkhoa", "Kim theo chuyên khoa", G,
     "Kiểu mũi kim và độ cong hay dùng ở từng chuyên khoa.",
     [{"front": sp["vi"], "back": " · ".join(sp["needles"][:6]) + " | cong " + " · ".join(sp["curves"]),
       "detail": sp.get("tissues", "") + (" " + sp["curvesNote"] if sp.get("curvesNote") else "")}
      for sp in eye["specialties"]],
     "Chuyên khoa {front} hay dùng mũi kim và độ cong nào?", "{back}: chuyên khoa nào?")

# ---------- Công nghệ & điểm bán hàng ----------
G = "Công nghệ & điểm bán hàng"
DAO_USP = {
    "bevel": "Sắc hơn, thuận tay, ổn định khi rạch",
    "edge": "Cạnh cắt sắc, vết cắt đồng đều",
    "nonglare": "Hạn chế phản xạ ánh sáng dưới kính hiển vi",
    "steel": "Lưỡi rất mỏng mà vẫn cứng, mũi dao bền chắc",
    "color": "Nhận ra nhanh nhóm dao trên bàn dụng cụ",
    "silicone": "Giảm lực cản khi xuyên mô",
    "marking": "Làm mốc bề rộng cổng bên và độ sâu đường rạch",
    "safety": "Che lưỡi khi bàn giao, thải bỏ",
}
DAO_IMG = {"bevel": "bevel", "edge": "edge", "nonglare": "nonglare-front", "steel": "steel"}
deck("cn-dao", "Công nghệ dao MANI", G,
     "8 công nghệ của dao phẫu thuật nhãn khoa và lợi ích khi tư vấn.",
     [{"front": t["vi"], "back": DAO_USP[t["id"]], "detail": t["text"], "img": img("dao", DAO_IMG.get(t["id"]))}
      for t in dao["tech"] if t["id"] in DAO_USP],
     "{front} mang lại lợi ích gì?", "Công nghệ dao nào giúp: {back}?",
     pic="Hình minh hoạ công nghệ dao nào?", pic_label="front", tf="{front}: {back}")

EF = {it["t"]: it for f in eye["features"] for it in f["items"]}
CF = {f["id"]: f for f in chi["features"]}
SP = {x["id"]: x for x in eye["specials"]}
kim_cards = [
    {"front": "Cạnh cắt mài ngang (kim)", "back": "Kim sắc bén, chất lượng ổn định",
     "detail": EF["Cạnh cắt mài ngang (crosslapped edge)"]["d"], "img": img("eyeless", "cross-lapped-edge")},
    {"front": "Phủ silicone (kim)", "back": "Xuyên mô lần đầu tốt, vẫn bền sau nhiều lần xuyên",
     "detail": EF["Phủ silicone"]["d"]},
    {"front": "Thép không gỉ bó sợi cứng (kim)", "back": "Dẻo, chịu uốn tốt, chống ăn mòn",
     "detail": EF["Thép không gỉ bó sợi cứng MANI (Hard Fiber Stainless Steel)"]["d"], "img": img("eyeless", "steel-structure")},
    {"front": "Lỗ đột chỉ bằng laser", "back": "Giảm tổn thương mô khi kim kéo chỉ",
     "detail": CF["laser"]["text"] if "laser" in CF else [f for f in chi["features"] if "laser" in f["vi"].lower()][0]["text"],
     "img": img("chi", "needle-structure")},
    {"front": "Xử lý đặc biệt ở đuôi kim", "back": "Giữ chỉ tối ưu, lực kéo tuột chỉ ổn định",
     "detail": EF["Xử lý đặc biệt"]["d"], "img": img("eyeless", "swage-treatment")},
    {"front": "Vát mép ngoài và mép trong đuôi kim", "back": "Không làm tổn thương mô, hạn chế hỏng sợi chỉ",
     "detail": EF["Vát mép ngoài và vát mép trong"]["d"], "img": img("eyeless", "swage-chamfer")},
    {"front": "Kim hai lỗ", "back": "Dùng cho chỉ khâu dạng vòng (loop suture)",
     "detail": SP["double"]["desc"], "img": img("eyeless", "double-hole")},
    {"front": "Kim đen", "back": "Không phản quang, dễ nhìn kim khi phẫu trường có máu",
     "detail": SP[[k for k in SP if k != "double"][0]]["desc"], "img": img("eyeless", "black-needle")},
    {"front": "Eyeless (chỉ liền kim)", "back": "Chỉ một sợi đi qua mô, không gập đôi như xỏ mắt kim",
     "detail": eye["meta"]["eyeless"]},
]
deck("cn-kim", "Công nghệ kim & chỉ", G,
     "Điểm khác biệt của kim Eyeless và chỉ khâu MANI.", kim_cards,
     "{front} mang lại lợi ích gì?", "Công nghệ nào giúp: {back}?",
     pic="Hình minh hoạ công nghệ nào?", pic_label="front", tf="{front}: {back}")

deck("cn-kim-nam", "MANI và công nghệ khoan laser", G,
     "Mốc lịch sử về lỗ kim bằng laser.",
     [{"front": "Năm MANI lần đầu khoan lỗ kim bằng laser", "back": "1972",
       "detail": EF["Khoan laser từ năm 1972"]["d"], "wrong": ["1986", "1995", "2003"]},
      {"front": "Lỗ kim bằng laser cho kim siêu nhỏ", "back": "Kim ít xâm lấn hơn",
       "detail": EF["Lỗ kim bằng laser cho kim siêu nhỏ"]["d"],
       "wrong": ["Kim rẻ hơn", "Kim dài hơn", "Không cần phủ silicone"]},
      {"front": "Phủ silicone dao nhãn khoa (đơn sáng chế MANI)", "back": "Giảm khoảng một nửa lực cản khi xuyên củng mạc",
       "detail": [t for t in dao["tech"] if t["id"] == "silicone"][0]["text"],
       "wrong": ["Tăng gấp đôi độ cứng lưỡi", "Chống gỉ cho cán dao", "Đổi màu cán dao"]},
      {"front": "Tỷ lệ phản xạ của phần dao được xử lý chống chói", "back": "≤ 6,5 %",
       "detail": [t for t in dao["tech"] if t["id"] == "nonglare"][0]["text"],
       "wrong": ["≤ 25 %", "≤ 50 %", "Khoảng 80 %"]}],
     "{front}?", None)

vp_cards = [
    {"front": "Ống gia cố của kìm vi phẫu", "back": "Kìm 25G/27G cứng tương đương mức 23G",
     "detail": "Ống gia cố giúp dụng cụ 25G/27G đạt độ cứng tương đương mức 23G, tăng khả năng kiểm soát và độ chính xác.",
     "img": img("nhan-khoa", "forceps-cat-sleeve")},
    {"front": "Lực bóp được tối ưu (kìm vi phẫu)", "back": "Thao tác tự nhiên, dễ kiểm soát, giảm run tay",
     "detail": "Lực bóp ban đầu được tối ưu giúp tránh đầu kìm di chuyển ngoài ý muốn; lực bóp ổn định trong suốt hành trình bóp; tay cầm bóp được sâu hơn.",
     "img": img("nhan-khoa", "forceps-cat-grip")},
    {"front": "Nút trượt (kìm vi phẫu)", "back": "Điều chỉnh chiều dài phần thân kìm lộ ra",
     "detail": "Wide Grip: phần thân kìm lộ ra 17 đến 28 mm. Slim Grip: 22 đến 33 mm."},
    {"front": "Đầu kìm đóng mở bằng thân kìm tịnh tiến", "back": "Đầu kìm ổn định trên trục, không co rút khi bóp",
     "detail": "Đầu kìm đóng mở nhờ chuyển động tịnh tiến của thân kìm, nên luôn giữ ổn định trên trục, giúp kẹp màng chính xác.",
     "img": img("nhan-khoa", "forceps-cat-tips")},
    {"front": "Đầu móc bo cong (móc mở vùng bè)", "back": "Nâng đầu móc khỏi thành ngoài ống Schlemm khi rạch",
     "detail": "Đầu móc bo cong, giúp nâng đầu móc khỏi thành ngoài ống Schlemm khi di chuyển dọc vùng bè để rạch.",
     "img": img("nhan-khoa", "hook-cat-curve")},
    {"front": "Đầu móc có bề rộng nhất định", "back": "Mở ra dải rạch đủ rộng, không chỉ một đường mảnh",
     "detail": "Dụng cụ đầu nhọn chỉ cắt được một đường mảnh, trong khi đầu móc có bề rộng nhất định, nên khi đẩy dọc vùng bè sẽ mở ra một dải rạch đủ rộng.",
     "img": img("nhan-khoa", "hook-cat-width")},
    {"front": "Mặt trong đánh bóng, hai mặt bên chống lóa", "back": "Dễ quan sát, hạn chế phản xạ ánh sáng",
     "detail": "Mặt trong đầu móc được đánh bóng, giúp phẫu thuật viên dễ quan sát. Hai mặt bên được xử lý chống lóa.",
     "img": img("nhan-khoa", "hook-cat-visibility")},
    {"front": "Vạch đánh dấu trên cán móc", "back": "Cho biết hướng của đầu móc",
     "detail": "Cán cầm to, bề mặt có vân chống trơn; có vạch đánh dấu cho biết hướng của đầu móc."},
]
deck("cn-viphau", "Điểm bán hàng dụng cụ vi phẫu", G,
     "Kìm vi phẫu và móc mở vùng bè: tính năng và lợi ích.", vp_cards,
     "{front} mang lại lợi ích gì?", "Tính năng nào giúp: {back}?",
     pic="Hình minh hoạ tính năng nào?", pic_label="front", tf="{front}: {back}")

# ---------- Kìm đính da Manipler (wiki: san-pham/manipler) ----------
G = "Kìm đính da Manipler"
deck("mp-sp", "Danh mục Manipler", G,
     "4 mã: Manipler AZ, DSX, S-2 (35 ghim cỡ rộng) và kìm tháo ghim.",
     [{"front": "AZ35WS", "back": "Manipler AZ 35W", "detail": "Ghim cỡ rộng, 35 ghim, dùng một lần. 6 chiếc/hộp, vô trùng (EO).",
       "img": img("ngoai-khoa", "manipler-az-dsx")},
      {"front": "DS35WS", "back": "Manipler DSX 35W", "detail": "Ghim cỡ rộng, 35 ghim, dùng một lần. 6 chiếc/hộp, vô trùng (EO).",
       "img": img("ngoai-khoa", "manipler-dsx")},
      {"front": "S235W", "back": "Manipler S-2 35W", "detail": "Ghim cỡ rộng, 35 ghim, dùng một lần. 6 chiếc/hộp, vô trùng (EO).",
       "img": img("ngoai-khoa", "manipler-s2")},
      {"front": "SR-1S", "back": "Kìm tháo ghim Manipler", "detail": "Kìm tháo ghim tái sử dụng. 1 chiếc/hộp, không vô trùng.",
       "img": img("ngoai-khoa", "manipler-remover")}],
     "Mã {front} là sản phẩm nào?", "{back} có mã đặt hàng nào?",
     code=True, pic="Đây là sản phẩm nào?", tf="Mã {front} là {back}")

deck("mp-dd", "Đặc điểm từng dòng Manipler", G,
     "Điểm nổi bật của Manipler AZ, DSX và S-2.",
     [{"front": "Chức năng chống kẹt ghim 6 nấc", "back": "Manipler DSX 35W",
       "detail": "Manipler DSX 35W: lực bóp nhẹ; thiết kế nhỏ gọn cải thiện tầm nhìn khi thao tác, giảm rác thải y tế; chức năng chống kẹt ghim 6 nấc.",
       "wrong": ["Manipler AZ 35W", "Manipler S-2 35W", "Kìm tháo ghim Manipler"]},
      {"front": "Lực bóp và trọng lượng nhẹ, cấu trúc vững chắc, hiệu suất ổn định", "back": "Manipler AZ 35W",
       "detail": "Manipler AZ 35W: lực bóp và trọng lượng nhẹ giúp thao tác bấm dễ dàng, chính xác; vật liệu thép chịu lực và thiết kế ghim tối ưu.",
       "wrong": ["Manipler DSX 35W", "Manipler S-2 35W", "Kìm tháo ghim Manipler"]},
      {"front": "Thiết kế công thái học, nhỏ gọn, tiết kiệm không gian lưu trữ", "back": "Manipler S-2 35W",
       "detail": "Manipler S-2 35W: thiết kế công thái học, đóng ghim chính xác; nhỏ gọn, tiết kiệm không gian lưu trữ.",
       "wrong": ["Manipler AZ 35W", "Manipler DSX 35W", "Kìm tháo ghim Manipler"]},
      {"front": "Thiết kế nhỏ gọn cải thiện tầm nhìn, giảm rác thải y tế", "back": "Manipler DSX 35W",
       "detail": "Manipler DSX 35W: lực bóp nhẹ; thiết kế nhỏ gọn cải thiện tầm nhìn khi thao tác, giảm rác thải y tế.",
       "wrong": ["Manipler AZ 35W", "Manipler S-2 35W", "Kìm tháo ghim Manipler"]}],
     "Đặc điểm \"{front}\" thuộc dòng nào?", None, tf="\"{front}\" là đặc điểm của {back}")

deck("mp-ts", "Thông số & an toàn Manipler", G,
     "Góc bấm, kích thước ghim, hạn dùng, lưu ý MRI.",
     [{"front": "Góc bấm khuyến nghị của Manipler AZ", "back": "50°", "wrong": ["30°", "45°", "70°"],
       "detail": "Góc giữa ray ghim và bề mặt mô khi bấm: Manipler AZ 50°, Manipler DSX 30° (thư khuyến nghị MANI 28/05/2026)."},
      {"front": "Góc bấm khuyến nghị của Manipler DSX", "back": "30°", "wrong": ["50°", "45°", "15°"],
       "detail": "Góc giữa ray ghim và bề mặt mô khi bấm: Manipler AZ 50°, Manipler DSX 30°."},
      {"front": "Bề rộng ghim sau bấm", "back": "6,9 mm", "wrong": ["4,2 mm", "5,0 mm", "8,5 mm"],
       "detail": "Cả Manipler AZ, DSX và S-2: rộng 6,9 mm, đường kính φ 0,58 mm."},
      {"front": "Đường kính ghim", "back": "φ 0,58 mm", "wrong": ["φ 0,30 mm", "φ 0,90 mm", "φ 1,2 mm"],
       "detail": "Ghim thép không gỉ 316L, đường kính φ 0,58 mm."},
      {"front": "Chiều cao chân ghim Manipler AZ, DSX", "back": "4,2 mm", "wrong": ["4,0 mm", "6,9 mm", "3,0 mm"],
       "detail": "Manipler AZ, DSX: cao chân ghim 4,2 mm. Manipler S-2: 4,0 mm."},
      {"front": "Vật liệu ghim Manipler", "back": "Thép không gỉ 316L", "wrong": ["Titan", "Nhựa tự tiêu", "Thép không gỉ SUS302"],
       "detail": "Ghim thép không gỉ 316L."},
      {"front": "Hạn dùng Manipler", "back": "5 năm sau tiệt trùng (EO)", "wrong": ["1 năm", "3 năm", "Không có hạn dùng"],
       "detail": "Bảo quản nhiệt độ phòng; dùng tới 5 năm sau tiệt trùng."},
      {"front": "Khoảng cách tối thiểu giữa các ghim", "back": "5 mm", "wrong": ["1 mm", "2 mm", "10 mm"],
       "detail": "Không bấm ghim với khoảng cách giữa các ghim dưới 5 mm."},
      {"front": "Ghim Manipler khi chụp MRI", "back": "MR Conditional, từ trường ≤ 3 Tesla",
       "wrong": ["Cấm chụp MRI", "An toàn với mọi máy MRI", "Phải tháo ghim trước khi chụp"],
       "detail": "Ghim MANI là MR Conditional: từ trường tĩnh ≤ 3 Tesla, gradient ≤ 1.500 Gauss/cm, SAR toàn thân tối đa 4 W/kg trong 15 phút."},
      {"front": "Quy cách Manipler AZ, DSX, S-2", "back": "6 chiếc/hộp, vô trùng (EO)", "wrong": ["1 chiếc/hộp, không vô trùng", "12 chiếc/hộp", "3 chiếc/hộp"],
       "detail": "Kìm tháo ghim SR-1S: 1 chiếc/hộp, không vô trùng, tái sử dụng."},
      {"front": "Số ghim trong một kìm Manipler 35W", "back": "35 ghim cỡ rộng", "wrong": ["25 ghim cỡ thường", "50 ghim", "15 ghim"],
       "detail": "35W = 35 ghim cỡ rộng (Wide)."}],
     "{front} là bao nhiêu / thế nào?", None, tf="{front}: {back}")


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

EYE_PARTS = [("cornea", "Cornea"), ("iris", "Iris"), ("pupil", "Pupil"), ("lens", "Crystalline Lens"),
             ("ac", "Anterior Chamber"), ("pc", "Posterior Chamber"), ("ciliary", "Ciliary Body"),
             ("sclera", "Sclera"), ("conj", "Conjunctiva"), ("retina", "Retina"), ("macula", "Macula"),
             ("optic", "Optic Nerve"), ("vitreous", "Vitreous"), ("muscle", "Extraocular Muscles")]
anat = {c["front"]: c for c in pick("ANATOMICAL")}
diagram = []
for pid, en in EYE_PARTS:
    c = anat[en]
    diagram.append({"id": pid, "en": en, "vi": c["back"], "d": c["detail"]})
deck("mat-cautruc", "Cấu trúc nhãn cầu", "Giải phẫu mắt",
     "14 cấu trúc của nhãn cầu: vị trí và chức năng.",
     [{"front": x["vi"], "back": x["d"].split(",")[0].rstrip("."), "detail": f"{x['en']}. {x['d']}", "part": x["id"]} for x in diagram],
     "{front} là gì?", "Cấu trúc nào: {back}?", tf="{front}: {back}")
deck("mat-ta", "Tên giải phẫu Anh – Việt", "Giải phẫu mắt",
     "Gọi đúng tên tiếng Anh và tiếng Việt của từng cấu trúc.",
     [{"front": x["en"], "back": x["vi"], "detail": x["d"], "part": x["id"]} for x in diagram],
     "\"{front}\" tiếng Việt là gì?", "\"{back}\" tiếng Anh là gì?", tf="\"{front}\" nghĩa là {back}")

deck("gl-giaiphau", "Giải phẫu & bệnh lý mắt", "Thuật ngữ",
     "Cấu trúc giải phẫu và tình trạng bệnh lý (Anh → Việt).", pick("ANATOMICAL", "PATHOLOGICAL"),
     "\"{front}\" tiếng Việt là gì?", "\"{back}\" tiếng Anh là gì?")
deck("gl-phauthuat", "Tên phẫu thuật nhãn khoa", "Thuật ngữ",
     "Kỹ thuật phẫu thuật và tên phẫu thuật trong danh mục (Anh → Việt).",
     pick("SURGICAL TECHNIQUES", "G1."),
     "\"{front}\" tiếng Việt là gì?", "\"{back}\" tiếng Anh là gì?")

# ---------- Bài sắp xếp (thứ tự đúng = thứ tự trong danh sách) ----------
ph = {st["t"]: st for st in [p for p in dao["procedures"] if p["id"] == "phaco"][0]["steps"]}
def fams(st):
    return ", ".join(f"{fam[x]['vi']} ({fam[x]['pre'].split(' ')[0]})" for x in st["f"])
usp_sizes = sorted({r["Cỡ chỉ (USP)"] for r in rows.values() if re.fullmatch(r"\d+-0", r["Cỡ chỉ (USP)"])},
                   key=lambda u: -int(u.split("-")[0]))
sequences = [
    {"id": "phaco", "title": "Dao trong ca Phaco", "prompt": "Xếp các đường rạch của ca Phaco theo đúng thứ tự",
     "items": [{"t": "Tạo cổng bên khoảng 1 mm", "d": fams(ph["Cổng bên khoảng 1 mm"])},
               {"t": "Rạch đường rạch chính giác mạc trong", "d": fams(ph["Đường rạch chính giác mạc trong"])},
               {"t": "Mở rộng vết mổ để đặt IOL", "d": fams(ph["Mở rộng vết mổ đặt IOL"])}]},
    {"id": "manipler", "title": "Cách bấm ghim Manipler", "prompt": "Xếp các bước bấm ghim theo IFU Manipler AZ",
     "items": [{"t": "Dùng kẹp có móc kéo hai mép da sát nhau, lật ra ngoài", "d": "Đặt nhẹ Manipler lên mép da đã lật."},
               {"t": "Đặt nhẹ Manipler vào giữa hai mép da", "d": "Đặt đúng thì thẩm mỹ và dễ tháo; ấn quá mạnh làm khó tháo ghim."},
               {"t": "Bóp cò hết cỡ", "d": "Ghim tự nhả khi thả cò; không thả cò trước khi chạm khung."},
               {"t": "Thả cò về hẳn vị trí ban đầu", "d": "Không nhấc kìm khi cò đang chuyển động."},
               {"t": "Nhấc kìm lên", "d": "Ghim đặt sai thì tháo bằng kìm tháo ghim và bấm lại."}]},
    {"id": "chi-cong", "title": "Độ cong kim chỉ nhãn khoa", "prompt": "Xếp mã độ cong từ ít cong đến cong nhiều", "pick": 4,
     "items": [{"t": c["k"], "d": f"{c['frac']} ({c['deg']}°)"} for c in sorted(
         [c for c in chi["curves"] if c.get("deg")], key=lambda c: c["deg"])]},
    {"id": "eye-cong", "title": "Độ cong kim Eyeless", "prompt": "Xếp mã độ cong từ ít cong đến cong nhiều", "pick": 4,
     "items": [{"t": c["code"], "d": f"{c['vi']} ({c['deg']}°)"} for c in sorted(
         [c for c in eye["curves"] if c.get("deg")], key=lambda c: c["deg"])]},
    {"id": "than", "title": "Độ bền uốn của thân kim", "prompt": "Xếp kiểu thân kim theo độ bền uốn, cao nhất trước",
     "items": [{"t": f"Thân {b['vi'].lower()}", "d": f"Độ bền uốn {str(b['bend']).replace('.', ',')}"}
               for b in sorted(eye["bodies"], key=lambda b: -b["bend"]) if b["id"] != "triangle"]},
    {"id": "usp", "title": "Cỡ chỉ USP", "prompt": "Xếp cỡ chỉ từ mảnh nhất đến to nhất", "pick": 4,
     "items": [{"t": u, "d": "Số đứng trước -0 càng lớn, sợi chỉ càng mảnh."} for u in usp_sizes]},
]
assert [b["id"] for b in eye["bodies"]].count("triangle") == 1

# ---------- Lộ trình học: chặng → bài ----------
def L(id_, title, decks_, types, seq=None, diagram=False, part=None):
    for d in decks_:
        assert any(x["id"] == d for x in decks), d
    les = {"id": id_, "title": title, "decks": decks_, "types": types}
    if seq: les["seq"] = seq
    if diagram: les["diagram"] = True
    if part: les["part"] = part
    return les

path = [
    {"id": "mat", "title": "Giải phẫu mắt", "sub": "Nền tảng để hiểu mọi ca mổ", "color": "#D2556B", "cover": None, "eye": True,
     "lessons": [L("mat-1", "Cấu trúc nhãn cầu", ["mat-cautruc"], ["diagram", "mcq", "tf"], diagram=True),
                 L("mat-2", "Tên Anh – Việt", ["mat-ta"], ["diagram", "match", "mcq", "tf"], diagram=True),
                 L("mat-3", "Giải phẫu & bệnh lý", ["gl-giaiphau"], ["mcq", "match", "tf"]),
                 L("mat-4", "Tên phẫu thuật", ["gl-phauthuat"], ["mcq", "match", "tf"])]},
    {"id": "dao", "title": "Dao nhãn khoa", "sub": "9 nhóm dao, màu cán, biến thể, công nghệ", "color": "#2F78B7",
     "cover": img("dao", "family"),
     "lessons": [L("dao-1", "Mã nhóm dao", ["dao-ma"], ["pic", "mcq", "choosepic", "type", "tf"]),
                 L("dao-2", "Màu cán & ứng dụng", ["dao-mau", "dao-ungdung"], ["mcq", "match", "tf"]),
                 dict(L("dao-nho", "Nhớ dao: hình, tên, màu, chức năng", ["dao-nho"], ["recall"]), n=8),
                 L("dao-3", "Biến thể dao", ["dao-bienthe"], ["mcq", "type", "tf"]),
                 L("dao-4", "Dao trong ca mổ", ["dao-buoc"], ["mcq", "order"], seq=["phaco"]),
                 L("dao-5", "Công nghệ dao", ["cn-dao", "cn-kim-nam"], ["pic", "mcq", "match", "tf"]),
                 L("dao-6", "Thông số kỹ thuật", ["dao-ts"], ["mcq", "tf"]),
                 L("dao-7", "Mã dao chi tiết", ["dao-sku"], ["mcq", "type", "tf"])]},
    {"id": "chi", "title": "Chỉ khâu nhãn khoa", "sub": "Loại chỉ, đầu kim, độ cong, mã chỉ", "color": "#23956A",
     "cover": img("chi", "hero"),
     "lessons": [L("chi-1", "Loại chỉ & nhãn hộp", ["chi-loai", "chi-nhan"], ["pic", "choosepic", "mcq", "tf"]),
                 L("chi-2", "Kiểu đầu kim", ["kim-dau"], ["pic", "choosepic", "type", "match", "mcq"]),
                 L("chi-3", "Độ cong & cỡ chỉ", ["kim-cong"], ["mcq", "type", "order", "tf"], seq=["chi-cong", "usp"]),
                 L("chi-4", "Chọn chỉ theo phẫu thuật", ["chi-phauthuat"], ["pic", "mcq", "tf"]),
                 L("chi-5", "Đọc mã chỉ", ["chi-ma"], ["mcq", "type", "tf"]),
                 L("chi-6", "Công nghệ kim & chỉ", ["cn-kim"], ["pic", "choosepic", "mcq", "match", "tf"]),
                 L("chi-7", "Bảng mã chỉ đầy đủ", ["chi-ma-all"], ["mcq", "type", "tf"])]},
    {"id": "eye", "title": "Kim Eyeless", "sub": "27 mũi kim, thân kim, độ cong, đọc mã", "color": "#6A55CF",
     "cover": img("eyeless", "cover-needle"),
     "lessons": [L("eye-1", "Nhóm mũi kim", ["eye-nhom", "eye-nhom-dd"], ["mcq", "tf", "match"]),
                 L("eye-2", "Mã mũi kim", ["eye-ma"], ["pic", "choosepic", "type", "mcq"]),
                 L("eye-3", "Ứng dụng & chuyên khoa", ["eye-ungdung", "eye-chuyenkhoa"], ["mcq", "tf"]),
                 L("eye-4", "Độ cong & thân kim", ["eye-cong", "eye-than"], ["mcq", "type", "order"], seq=["eye-cong", "than"]),
                 L("eye-5", "Đọc mã kim", ["eye-docma"], ["mcq", "match", "tf"])]},
    {"id": "vp", "title": "Dụng cụ vi phẫu", "sub": "Kìm vi phẫu và móc mở vùng bè", "color": "#D9822B",
     "cover": img("nhan-khoa", "forceps-product"),
     "lessons": [L("vp-1", "Đọc mã kìm & móc", ["vi-phau"], ["mcq", "type", "tf"]),
                 L("vp-2", "Điểm bán hàng", ["cn-viphau"], ["pic", "choosepic", "mcq", "tf"]),
                 L("vp-3", "Ứng dụng & cách dùng", ["vp-ud"], ["mcq", "tf"])]},
    {"id": "mp", "title": "Kìm đính da Manipler", "sub": "Ngoại khoa: ghim da và kìm tháo ghim", "color": "#1C8C9E",
     "cover": img("ngoai-khoa", "manipler-az-dsx"),
     "lessons": [L("mp-1", "Danh mục Manipler", ["mp-sp"], ["pic", "choosepic", "type", "mcq", "tf"]),
                 L("mp-2", "Đặc điểm từng dòng", ["mp-dd"], ["mcq", "tf"]),
                 L("mp-3", "Cách bấm ghim", ["mp-ts"], ["order", "mcq"], seq=["manipler"]),
                 L("mp-4", "Thông số & an toàn", ["mp-ts"], ["mcq", "tf"])]},
    {"id": "tn", "title": "Thuật ngữ dao & chỉ", "sub": "Anh – Việt cho tài liệu, catalogue", "color": "#55687A", "cover": None,
     "lessons": [L("tn-1", "Thuật ngữ 1", ["thuatngu-sp"], ["mcq", "match", "tf"], part=[0, 20]),
                 L("tn-2", "Thuật ngữ 2", ["thuatngu-sp"], ["mcq", "match", "tf"], part=[20, 40]),
                 L("tn-3", "Thuật ngữ 3", ["thuatngu-sp"], ["mcq", "match", "tf"], part=[40, 99])]},
]

# ---------- Dữ liệu tra cứu (tab Tra cứu, bản xem trước) ----------
lk_knives = []
for f in dao["families"]:
    lk_knives.append({
        "id": f["id"], "pre": f["pre"], "vi": f["vi"], "en": f["en"], "color": f["color"], "colorName": f["colorName"],
        "app": f["app"], "lede": f.get("lede", ""), "img": img("dao", f["img"]),
        "imgs": [{"src": img("dao", x["src"]), "cap": x["cap"]} for x in f.get("imgs", []) if img("dao", x["src"])],
        "range": f.get("range"), "specs": [{"k": x["k"], "v": x["v"]} for x in f.get("specs", [])],
        "variants": [{"k": x["k"], "vi": x["vi"], "range": x.get("range", ""), "text": x.get("text", "")} for x in f.get("variants", [])],
        "notes": f.get("notes", []), "cols": [DIM.get(k, k) for k in f["cols"]], "colKeys": f["cols"],
        "codes": f["codes"]})
dao_proc = {p["id"]: p for p in dao["procedures"]}
FAM_PRE = {f["id"]: f["pre"] for f in dao["families"]}
# Ghép ca mổ: bước dùng dao (dao-nhan-khoa.json) + chỉ khâu gợi ý (chi-nhan-khoa.json)
CASE_MAP = [("phaco", ["cataract"]), ("glaucoma", ["glaucoma"]), ("pterygium", ["pterygium"]),
            ("vitrectomy", ["vitrectomy"]), ("lri", [])]
used_chi = set()
lk_cases = []
for did, cids in CASE_MAP:
    dp = dao_proc.get(did)
    if not dp:
        continue
    cp = [c for c in chi["procedures"] if c["id"] in cids]
    used_chi.update(c["id"] for c in cp)
    lk_cases.append({"id": did, "vi": dp["vi"], "img": img("dao", dp.get("img")),
                     "steps": [{"t": st["t"], "fam": [FAM_PRE.get(x, x.upper()) for x in st["f"]], "famIds": st["f"],
                                "codes": st.get("codes", ""), "why": st.get("why", "")} for st in dp["steps"]],
                     "sutures": [{"vi": c["vi"], "lede": c["lede"], "points": c["points"], "codes": c["codes"],
                                  "photo": img("chi", c.get("photo")),
                                  "imgs": [{"src": img("chi", x[0]), "cap": x[1]} for x in c.get("imgs", []) if img("chi", x[0])]}
                                 for c in cp]})
for c in chi["procedures"]:
    if c["id"] in used_chi:
        continue
    lk_cases.append({"id": c["id"], "vi": c["vi"], "part": c.get("part", ""), "img": img("chi", c.get("photo")), "steps": [],
                     "sutures": [{"vi": c["vi"], "lede": c["lede"], "points": c["points"], "codes": c["codes"],
                                  "photo": img("chi", c.get("photo")),
                                  "imgs": [{"src": img("chi", x[0]), "cap": x[1]} for x in c.get("imgs", []) if img("chi", x[0])]}]})
def mat_id(en):
    for m in sorted(chi["materials"], key=lambda m: -len(m["match"])):
        if en.lower().startswith(m["match"].lower()):
            return m["id"]
    return ""
lk_sutures = [[code, r["Cỡ chỉ (USP)"], r["Loại chỉ"].split(",")[0], r["Chiều dài chỉ"],
               "1" if r["Một đầu kim (Single-armed)"].strip() == "Có" else "", r["Kiểu đầu kim"], r["Chiều dài kim"],
               r["Độ cong"], r["Đường kính kim"], r["Mã kim"], r["Ứng dụng chính"], mat_id(r["Suture (EN)"])] for code, r in rows.items()]
lk_needles = [{"k": n["k"], "vi": n["vi"], "en": n["en"], "tissue": n.get("tissue", ""), "desc": n.get("desc", ""),
               "img": img("chi", "tip-" + n["k"]), "sym": img("chi", "sym-" + n["k"])} for n in chi["needles"]]
lk_curves = [{"k": c["k"], "frac": c["frac"], "deg": c.get("deg"), "use": c.get("use", "")} for c in chi["curves"]]
lk_materials = [{"id": m["id"], "vi": m["vi"], "en": m["en"], "label": m.get("label", ""), "labelHex": m.get("labelHex"), "hex": m.get("hex"),
                 "img": img("chi", m.get("img")), "macro": img("chi", m.get("macro")), "struct": m.get("struct", ""), "abs": m.get("abs"),
                 "hydro": m.get("hydro", ""), "react": m.get("react", ""), "color": m.get("color", ""), "handling": m.get("handling", ""),
                 "lede": m.get("lede", ""), "uses": m.get("uses", []), "match": m.get("match", "")} for m in chi["materials"]]
TECH_IMG = {"nonglare": ["nonglare-front", "nonglare-back"], "color": ["family"]}
lk_tech = {"dao": [{"id": t["id"], "vi": t["vi"], "en": t["en"], "text": t["text"], "pat": t.get("pat", []),
                    "imgs": [img("dao", x) for x in TECH_IMG.get(t["id"], [t.get("img")]) if img("dao", x)]} for t in dao["tech"]],
           "chi": [{"id": f["id"], "vi": f["vi"], "en": f["en"], "kicker": f.get("kicker", ""), "text": f["text"],
                    "imgs": [img("chi", f.get("img"))] if img("chi", f.get("img")) else []} for f in chi["features"]]}
NK = lambda n: img("nhan-khoa", n)
# Điểm nổi bật kìm vi phẫu, móc mở vùng bè (theo trang sản phẩm trên wiki, nguồn catalogue S0038 / S0017 tiếng Việt)
lk_micro = {
  "forcepsApp": "Phẫu thuật dịch kính, võng mạc qua hệ thống trocar: kẹp và thao tác mô trong nhãn cầu, bóc màng trước võng mạc, bóc màng giới hạn trong (ILM). Đưa vào và rút ra qua canuyn / cổng cùng gauge khi đầu kìm đóng.",
  "lineImgs": [{"src": NK("forceps-cat-wide"), "cap": "Tay cầm bản rộng · thân kìm 28 mm"}, {"src": NK("forceps-cat-slim"), "cap": "Tay cầm mảnh · thân kìm 33 mm"}],
  "forcepsUsp": [
    {"t": "Chính xác như đầu ngón tay", "d": "Lực bóp được tối ưu giúp thao tác tự nhiên, dễ kiểm soát, giảm run tay: lực bóp ban đầu tránh đầu kìm di chuyển ngoài ý muốn, lực bóp ổn định suốt hành trình, tay cầm bóp được sâu hơn.", "img": NK("forceps-cat-grip")},
    {"t": "Độ cứng vượt trội", "d": "Ống gia cố giúp dụng cụ 25G/27G đạt độ cứng tương đương mức 23G, tăng khả năng kiểm soát và độ chính xác.", "img": NK("forceps-cat-sleeve")},
    {"t": "Nút trượt, dạng đầu kìm, định vị chính xác", "d": "Nút trượt điều chỉnh chiều dài phần thân kìm lộ ra. Dạng đầu kìm tròn, vuông, ILM. Đầu kìm đóng mở nhờ chuyển động tịnh tiến của thân kìm nên luôn ổn định trên trục, kẹp màng chính xác tại vị trí mục tiêu.", "img": NK("forceps-cat-tips")}],
  "hookApp": "Phẫu thuật glôcôm: mở vùng bè (trabeculotomy) từ phía trong tiền phòng. Móc đưa qua đường rạch cổng bên từ 1 mm (tạo bằng dao tạo cổng bên MSP), rồi đẩy dọc vùng bè để rạch mở vào ống Schlemm.",
  "hookUsp": [
    {"t": "Đầu móc thiết kế riêng của MANI", "d": "Đầu móc bo cong, giúp nâng đầu móc khỏi thành ngoài ống Schlemm khi di chuyển dọc vùng bè để rạch.", "img": NK("hook-cat-curve")},
    {"t": "Tạo dải rạch đủ rộng", "d": "Dụng cụ đầu nhọn chỉ cắt được một đường mảnh, còn đầu móc có bề rộng nhất định nên mở ra một dải rạch đủ rộng.", "img": NK("hook-cat-width")},
    {"t": "Dễ quan sát hơn", "d": "Mặt trong đầu móc được đánh bóng, dễ quan sát. Hai mặt bên được xử lý chống lóa, hạn chế phản xạ ánh sáng.", "img": NK("hook-cat-visibility")},
    {"t": "Cầm và thao tác dễ dàng", "d": "Cán cầm to, bề mặt có vân chống trơn; có vạch đánh dấu hướng của đầu móc; đưa qua được đường rạch cổng bên từ 1 mm.", "img": NK("hook-cat-dims")}],
  "hookImg": NK("hook-product")}
lk_terms = [{"en": t["en"], "vi": t.get("vi") or t.get("k") or "", "d": t.get("d") or t.get("text") or ""}
            for t in dao["terms"] + chi["terms"] if t.get("en")]
for name, items in sections.items():
    for it in items:
        lk_terms.append({"en": it["front"], "vi": it["back"], "d": it["detail"], "g": name})
lookup = {"knives": lk_knives, "cases": lk_cases, "sutures": lk_sutures, "needles": lk_needles, "curves": lk_curves,
          "materials": lk_materials, "forceps": {"name": vp["forceps"]["name"], "tips": vp["forceps"]["tips"],
          "lines": vp["forceps"]["lines"], "codes": vp["forceps"]["codes"], "pack": vp["forceps"]["pack"]},
          "hook": vp["hook"], "terms": lk_terms, "tech": lk_tech, "micro": lk_micro}

for d in decks:
    assert all(len(c.get("wrong", [])) >= 3 for c in d["cards"]) or len({c["back"] for c in d["cards"]}) >= 4, f"Bộ {d['id']} cần ít nhất 4 thẻ để làm quiz ({len(d['cards'])})"

# Ghi dữ liệu + chép ảnh
(OUT / "data").mkdir(exist_ok=True)
meta = {"updated": max(dao["meta"]["updated"], chi["meta"]["updated"], vp["updated"], eye["meta"]["updated"]),
        "source": "MMH Wiki (phần dữ liệu công khai của MMH Library)"}
(OUT / "data" / "decks.js").write_text(
    "// Tệp sinh tự động bởi tools/build_data.py. Không sửa tay.\n"
    f"window.MANI_META = {json.dumps(meta, ensure_ascii=False)};\n"
    f"window.MANI_DECKS = {json.dumps(decks, ensure_ascii=False, indent=1)};\n"
    f"window.MANI_SEQ = {json.dumps(sequences, ensure_ascii=False, indent=1)};\n"
    f"window.MANI_EYE = {json.dumps(diagram, ensure_ascii=False, indent=1)};\n"
    f"window.MANI_PATH = {json.dumps(path, ensure_ascii=False, indent=1)};\n", encoding="utf-8")
(OUT / "data" / "lookup.js").write_text(
    "// Tệp sinh tự động bởi tools/build_data.py. Không sửa tay.\n"
    f"window.MANI_LOOKUP = {json.dumps(lookup, ensure_ascii=False)};\n", encoding="utf-8")
if (OUT / "img").exists():
    shutil.rmtree(OUT / "img")
for folder, name in sorted(images):
    dst = OUT / "img" / folder
    dst.mkdir(parents=True, exist_ok=True)
    shutil.copy2(IMG_SRC / folder / f"{name}.webp", dst / f"{name}.webp")

# Danh sách ảnh để service worker lưu sẵn (học offline)
(OUT / "data" / "assets.json").write_text(
    json.dumps([f"img/{f}/{n}.webp" for f, n in sorted(images)], ensure_ascii=False, indent=0), encoding="utf-8")

total = sum(len(d["cards"]) for d in decks)
print(f"{len(decks)} bộ thẻ, {total} thẻ, {len(images)} ảnh")
for d in decks:
    print(f"  {d['id']:<14} {len(d['cards']):>4}  {d['title']}")
