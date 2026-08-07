import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Car, ChevronDown, Clock3, ExternalLink, Fish, Leaf, MapPin, Menu, MessageCircle, Phone, ShieldCheck, Users, X } from "lucide-react";
import { useState } from "react";
import logoThacThuy from "@/assets/logo-thac-thuy.webp";
import { restaurant } from "@/content/restaurant";

export const Route = createFileRoute("/")({ component: LandingPage });

const Icon = ({ name }: { name: string }) => {
  const icons = { clock: Clock3, users: Users, map: MapPin, car: Car } as const;
  const C = icons[name as keyof typeof icons] ?? Leaf;
  return <C aria-hidden="true" />;
};

function Brand() {
  return <a className="brand" href="#top" aria-label="Nhà hàng Thác Thúy - về đầu trang"><img src={logoThacThuy} alt="" width="600" height="561" /><span className="brand-name">Nhà hàng Thác Thúy</span></a>;
}

function BookingForm() {
  const [notice, setNotice] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = [
      "YÊU CẦU ĐẶT BÀN - NHÀ HÀNG THÁC THÚY",
      `Khách hàng: ${form.get("name")}`,
      `Số điện thoại: ${form.get("phone")}`,
      `Ngày: ${form.get("date")}`,
      `Giờ dự kiến: ${form.get("time")}`,
      `Số khách: ${form.get("guests")}`,
      `Ghi chú: ${form.get("note") || "Không có"}`,
    ].join("\n");
    setNotice("Thông tin đã được chuẩn bị. Vui lòng gửi tin nhắn Zalo để nhà hàng xác nhận bàn.");
    window.open(`${restaurant.channels.zalo.href}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return <section className="booking section" id="dat-ban"><div className="shell booking-shell"><div className="booking-intro"><p className="eyebrow">Lên lịch cho bữa ăn</p><h2>Gửi yêu cầu đặt bàn</h2><p>Điền thông tin trong chưa đầy một phút. Nhà hàng sẽ liên hệ lại để xác nhận thời gian, món ăn và tình trạng bàn.</p><ul><li><Clock3 /> Chọn ngày và giờ dự kiến</li><li><Users /> Cho biết số người tham dự</li><li><MessageCircle /> Nhận xác nhận trực tiếp từ nhà hàng</li></ul></div><form className="booking-form" onSubmit={submitBooking}><div className="field full"><label htmlFor="booking-name">Tên khách hàng</label><input id="booking-name" name="name" autoComplete="name" placeholder="Ví dụ: Nguyễn Minh Anh" required /></div><div className="field full"><label htmlFor="booking-phone">Số điện thoại</label><input id="booking-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9 +]{9,15}" placeholder="Số để nhà hàng liên hệ" required /></div><div className="field"><label htmlFor="booking-date">Ngày đến</label><input id="booking-date" name="date" type="date" min={today} required /></div><div className="field"><label htmlFor="booking-time">Giờ dự kiến</label><input id="booking-time" name="time" type="time" required /></div><div className="field full"><label htmlFor="booking-guests">Số lượng khách</label><select id="booking-guests" name="guests" defaultValue="" required><option value="" disabled>Chọn số khách</option>{Array.from({ length: 20 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} khách</option>)}<option value="Trên 20">Trên 20 khách</option></select></div><div className="field full"><label htmlFor="booking-note">Ghi chú <span>(không bắt buộc)</span></label><textarea id="booking-note" name="note" rows={3} placeholder="Món quan tâm, trẻ nhỏ, dịp đặc biệt..." /></div><p className="booking-policy full">Gửi yêu cầu chưa đồng nghĩa bàn đã được giữ. Nhà hàng sẽ liên hệ để xác nhận.</p><button className="button button-gold full" type="submit"><MessageCircle /> Gửi yêu cầu qua Zalo</button>{notice && <p className="booking-notice full" role="status">{notice}</p>}</form></div></section>;
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="restaurant-page" id="top">
    <header className="site-header">
      <div className="shell header-inner"><Brand />
        <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Điều hướng chính">
          {restaurant.nav.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
          <a className="button button-gold nav-cta" href="#dat-ban">Đặt bàn</a>
        </nav>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Đóng menu" : "Mở menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </div>
    </header>

    <main>
      <section className="hero" aria-labelledby="hero-title">
        <img src={restaurant.media.hero.src} alt={restaurant.media.hero.alt} width="1536" height="1024" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="shell hero-content"><p className="eyebrow">Ẩm thực giữa thiên nhiên Bắc Quang</p><h1 id="hero-title"><span>Đặc sản cá tầm</span><span>bên dòng suối</span><em>Thác Thúy</em></h1><p>{restaurant.heroDescription}</p><div className="hero-actions"><a className="button button-gold" href="#dat-ban">Gửi yêu cầu đặt bàn</a><a className="button button-light" href={restaurant.channels.map.href} target="_blank" rel="noreferrer"><MapPin /> Xem đường đi</a></div><span className="media-note">Ảnh minh họa định hướng — chờ ảnh thực tế được duyệt</span></div>
      </section>

      <section className="proof shell" aria-label="Thông tin nhanh">{restaurant.proof.map((item) => <div className="proof-item" key={item.title}><Icon name={item.icon} /><span><b>{item.title}</b><small>{item.detail}</small></span></div>)}</section>

      <section className="section shell" id="mon-dac-trung"><header className="section-heading"><p className="eyebrow dark">Hương vị của núi rừng</p><h2>Ba món nên thử</h2><p>Những gợi ý nổi bật từ thông tin công khai; vui lòng liên hệ nhà hàng để biết món phục vụ trong ngày.</p></header><div className="dish-grid">{restaurant.dishes.map((dish, i) => <article className="dish-card" key={dish.name}><div className={`dish-image crop-${i}`}><img src={restaurant.media.hero.src} alt="" loading="lazy" width="720" height="480" /><span>Gợi ý món</span></div><div className="card-body"><h3>{dish.name}</h3><p>{dish.description}</p><a href={restaurant.channels.phone.href}>Hỏi món hôm nay <ArrowRight /></a></div></article>)}</div></section>

      <section className="process-section"><div className="section shell"><header className="section-heading compact"><p className="eyebrow dark">Minh bạch từng bước</p><h2>Từ hồ cá đến mâm nóng</h2></header><ol className="process">{restaurant.process.map((step, i) => <li key={step.title}><span>{i + 1}</span><div><b>{step.title}</b><small>{step.detail}</small></div>{i < restaurant.process.length - 1 && <ArrowRight className="process-arrow" />}</li>)}</ol></div></section>

      <section className="experience section" id="khong-gian"><div className="shell experience-grid"><div className="experience-photo"><img src={restaurant.media.hero.src} alt="Không gian nhà hàng ven suối — ảnh minh họa" loading="lazy" width="900" height="700" /><span>Ảnh minh họa</span></div><div className="experience-copy"><p className="eyebrow">Một điểm dừng giữa thiên nhiên</p><h2>Không chỉ là một bữa ăn</h2><p>Thác Thúy được biết đến qua bối cảnh gần suối, phù hợp cho một bữa ăn thư thả cùng gia đình và bạn bè khi ghé Bắc Quang.</p><div className="experience-points"><div><Fish /><b>Món cá địa phương</b><small>Gợi ý từ các bài giới thiệu công khai</small></div><div><Leaf /><b>Gần thiên nhiên</b><small>Không gian suối và cây xanh</small></div><div><Users /><b>Cho dịp sum họp</b><small>Liên hệ trước để được tư vấn</small></div></div></div></div></section>

      <section className="section shell" id="khach-doan"><div className="group-callout"><div><p className="eyebrow">Đi cùng gia đình hoặc đoàn?</p><h2>Để nhà hàng tư vấn bữa ăn phù hợp</h2><p>Thông tin set món, sức chứa và khu ngồi cần được nhà hàng xác nhận trực tiếp.</p></div><a className="button button-gold" href={restaurant.channels.phone.href}><Phone /> Gọi tư vấn</a></div></section>

      <BookingForm />

      <section className="visit section" id="chi-duong"><div className="shell"><header className="section-heading"><p className="eyebrow">Lên kế hoạch ghé Thác Thúy</p><h2>Liên hệ & chỉ đường</h2></header><div className="visit-grid"><div className="contact-card"><h3>{restaurant.name}</h3><p><MapPin /> {restaurant.area}</p><a href={restaurant.channels.phone.href}><Phone /> {restaurant.channels.phone.label}</a><a href={restaurant.channels.zalo.href} target="_blank" rel="noreferrer"><MessageCircle /> Nhắn Zalo</a><a href={restaurant.channels.facebook.href} target="_blank" rel="noreferrer"><ExternalLink /> Facebook</a><p className="verification"><ShieldCheck /> Địa chỉ chi tiết và giờ mở cửa đang chờ xác nhận.</p></div><a className="map-card" href={restaurant.channels.map.href} target="_blank" rel="noreferrer" aria-label="Mở chỉ đường trên Google Maps"><div className="map-lines"/><span className="map-pin"><MapPin /></span><b>Mở chỉ đường trên Google Maps <ArrowRight /></b></a></div></div></section>

      <section className="faq section shell"><header className="section-heading"><p className="eyebrow dark">Trước khi bạn ghé</p><h2>Thông tin cần biết</h2></header>{restaurant.faq.map((item) => <details key={item.q}><summary>{item.q}<ChevronDown /></summary><p>{item.a}</p></details>)}</section>
    </main>
    <footer><div className="shell footer-inner"><Brand /><p>Đặc sản cá bên dòng suối tại Bắc Quang.</p><small>© 2026 Thác Thúy. Thông tin trên trang cần được xác nhận trực tiếp khi đặt bàn.</small></div></footer>
    <nav className="mobile-actions" aria-label="Liên hệ nhanh"><a href={restaurant.channels.phone.href}><Phone /><span>Gọi</span></a><a href={restaurant.channels.zalo.href}><MessageCircle /><span>Zalo</span></a><a href={restaurant.channels.map.href}><MapPin /><span>Chỉ đường</span></a><a href="#dat-ban"><Users /><span>Đặt bàn ngay</span></a></nav>
  </div>;
}

