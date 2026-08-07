import heroImage from "@/assets/thac-thuy-concept.webp";

export const restaurant = {
  name: "Nhà hàng Thác Thúy",
  area: "Khu Thác Thúy, Bắc Quang, Hà Giang",
  heroDescription: "Một điểm dừng bên dòng suối để thưởng thức các món cá và tận hưởng nhịp nghỉ chậm giữa thiên nhiên.",
  nav: [
    { label: "Món đặc trưng", href: "#mon-dac-trung" },
    { label: "Không gian", href: "#khong-gian" },
    { label: "Khách đoàn", href: "#khach-doan" },
    { label: "Chỉ đường", href: "#chi-duong" },
  ],
  channels: {
    phone: { label: "0328 049 888", href: "tel:+84328049888" },
    zalo: { href: "https://zalo.me/84328049888" },
    facebook: { href: "https://www.facebook.com/thacthuy.nhahang" },
    map: { href: "https://www.google.com/maps/search/?api=1&query=Thac+Thuy+Bac+Quang+Ha+Giang" },
  },
  proof: [
    { icon: "clock", title: "Gọi trước khi ghé", detail: "Xác nhận giờ và món hôm nay" },
    { icon: "users", title: "Gia đình & nhóm bạn", detail: "Gọi trước để được tư vấn" },
    { icon: "map", title: "Khu Thác Thúy", detail: "Bắc Quang, Hà Giang" },
    { icon: "car", title: "Dễ dàng tìm đường", detail: "Mở bản đồ hoặc gọi nhà hàng" },
  ],
  dishes: [
    { name: "Cá bỗng nướng", description: "Món cá nướng được nhắc đến trong các bài giới thiệu về nhà hàng." },
    { name: "Lẩu cá tầm", description: "Gợi ý ấm bụng cho bữa ăn theo nhóm; vui lòng hỏi tình trạng món." },
    { name: "Cá suối chế biến theo ngày", description: "Liên hệ trực tiếp để biết loại cá và cách chế biến đang phục vụ." },
  ],
  process: [
    { title: "Chọn món", detail: "Hỏi món đang phục vụ" },
    { title: "Xác nhận", detail: "Nhà hàng tư vấn trực tiếp" },
    { title: "Chế biến", detail: "Theo món đã thống nhất" },
    { title: "Lên mâm", detail: "Thưởng thức khi còn nóng" },
  ],
  faq: [
    { q: "Có cần gọi trước khi tới không?", a: "Nên gọi trước để xác nhận giờ phục vụ, món trong ngày và hướng dẫn đường đi." },
    { q: "Trang web có đặt bàn trực tuyến không?", a: "Chưa. Các nút liên hệ sẽ mở cuộc gọi hoặc Zalo; bàn chỉ được xác nhận trực tiếp bởi nhà hàng." },
    { q: "Giá món và giờ mở cửa ở đâu?", a: "Các thông tin này chưa đủ dữ liệu đã duyệt để đăng công khai. Vui lòng liên hệ nhà hàng." },
  ],
  media: { hero: { src: heroImage, alt: "Minh họa không gian nhà hàng gỗ bên suối với các món cá trên bàn" } },
} as const;
