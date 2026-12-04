/** Plain, everyday Vietnamese copy — zero technical jargon. */

export interface GuideStep {
  num: string;
  title: string;
  bullets: string[];
  note?: string;
}

export const ANDROID_GUIDE_STEPS: GuideStep[] = [
  {
    num: '01',
    title: 'Tải sẵn game bản Nhật và kết nối Wi-Fi',
    bullets: [
      'Cài sẵn game **Azur Promilia (bản tiếng Nhật)** trên điện thoại Android 11 trở lên, mở vào tới màn hình đăng nhập để game tải xong dữ liệu rồi thoát hẳn game.',
      'Bật **Wi-Fi** trên điện thoại (chỉ cần Wi-Fi trong lúc cài Tiếng Việt; cài xong bạn tắt Wi-Fi chơi bằng 4G/5G bình thường).',
    ],
  },
  {
    num: '02',
    title: 'Tải và mở ứng dụng Azur Việt Hóa',
    bullets: [
      'Bấm nút **Tải về cho Android** ở ngay mục Tải về phía trên, chờ tải xong rồi chạm vào tệp vừa tải để cài đặt.',
      'Nếu điện thoại hỏi *"Cho phép cài ứng dụng từ nguồn này"*, bạn gạt bật cho phép rồi bấm **Cài đặt**.',
    ],
  },
  {
    num: '03',
    title: 'Bật mục Gỡ lỗi không dây trong Cài đặt điện thoại',
    bullets: [
      'Mở **Cài đặt** của điện thoại → vào **Giới thiệu về điện thoại** → chạm liên tiếp **7 lần** vào dòng **Số bản dựng** (với máy Xiaomi thì chạm 7 lần vào dòng **Phiên bản HyperOS / MIUI**).',
      'Quay ra mở mục **Tùy chọn nhà phát triển** vừa xuất hiện → tìm và gạt bật **Gỡ lỗi không dây**, sau đó chọn **Cho phép**.',
    ],
    note: 'Nếu bạn dùng máy Xiaomi hoặc OPPO / Realme, nhớ bật thêm 1 nút phụ ở bảng lưu ý từng hãng máy ngay bên dưới bước 5.',
  },
  {
    num: '04',
    title: 'Nhập mã 6 chữ số để kết nối (chỉ làm 1 lần đầu tiên)',
    bullets: [
      'Mở ứng dụng **Azur Việt Hóa**, bấm **Cho phép thông báo**, rồi bấm nút mở sang màn hình **Gỡ lỗi không dây**.',
      'Chạm vào dòng **"Ghép nối thiết bị bằng mã ghép nối"** để điện thoại hiện lên **mã gồm 6 chữ số**.',
      'Giữ nguyên màn hình đang hiện 6 số đó, kéo thanh thông báo từ mép trên màn hình xuống và nhập 6 số vào ô của ứng dụng.',
    ],
    note: 'Đừng bấm nút quay lại làm đóng bảng 6 số trước khi nhập xong vì máy sẽ tự đổi sang mã khác. Từ những lần cập nhật sau bạn chỉ cần bấm "Kết nối nhanh".',
  },
  {
    num: '05',
    title: 'Bấm Cài Tiếng Việt và vào chơi',
    bullets: [
      'Quay lại màn hình chính của ứng dụng **Azur Việt Hóa**, bấm nút **[ Cài Tiếng Việt ]** và chờ khoảng 20 giây cho chạy xong 100%.',
      'Cài xong ứng dụng sẽ tự tắt lại chế độ gỡ lỗi để bạn mở **VNeID và Ngân hàng** bình thường. Bây giờ mở game lên thưởng thức Tiếng Việt thôi!',
    ],
  },
];

export interface OemNote {
  oem: string;
  os: string;
  tip: string;
}

export const OEM_NOTES: OemNote[] = [
  {
    oem: 'Xiaomi · Redmi · POCO',
    os: 'HyperOS / MIUI',
    tip: 'Trong **Tùy chọn nhà phát triển**, bạn kéo xuống bật thêm dòng **"Gỡ lỗi USB (Cài đặt bảo mật)"** và bấm chấp nhận đếm ngược thì ứng dụng mới chép Tiếng Việt vào game được.',
  },
  {
    oem: 'OPPO · Realme · OnePlus',
    os: 'ColorOS / RealmeUI',
    tip: 'Trong **Tùy chọn nhà phát triển**, kéo xuống dòng **cuối cùng** của trang và gạt bật **"Tắt giám sát quyền"** (Disable permission monitoring), rồi tắt – bật lại Gỡ lỗi không dây một lần.',
  },
  {
    oem: 'Samsung Galaxy',
    os: 'One UI 6 trở lên',
    tip: 'Nếu dòng **Gỡ lỗi không dây** bị làm mờ không gạt được, bạn vào **Cài đặt → Bảo mật và quyền riêng tư → Trình tự động chặn (Auto Blocker)** tắt tạm trong lúc cài.',
  },
  {
    oem: 'Vivo · Pixel · ROG · Hãng khác',
    os: 'Android 11+ mặc định',
    tip: 'Không cần bật thêm nút phụ nào — bạn chỉ cần giữ kết nối **Wi-Fi** và bấm cho phép ứng dụng hiện thông báo để nhập mã 6 số.',
  },
];

export interface CommonTrouble {
  title: string;
  fix: string;
}

export const COMMON_TROUBLES: CommonTrouble[] = [
  {
    title: 'Nhập mã 6 số nhưng xoay vòng không kết nối được?',
    fix: 'Do bảng 6 số bị đóng trước khi nhập xong nên số đã đổi. Bạn mở lại bảng 6 số, **để nguyên trên màn hình**, rồi kéo thanh thông báo từ trên xuống để gõ 6 số ngay trên đó.',
  },
  {
    title: 'Bấm cài bị báo thiếu quyền trên máy Xiaomi / OPPO / Realme?',
    fix: 'Máy Xiaomi cần bật thêm **"Gỡ lỗi USB (Cài đặt bảo mật)"**; máy OPPO / Realme cần kéo xuống cuối trang bật **"Tắt giám sát quyền"** trong mục Tùy chọn nhà phát triển.',
  },
  {
    title: 'Không gạt bật được công tắc Gỡ lỗi không dây?',
    fix: 'Hãy kiểm tra xem điện thoại đã bắt **Wi-Fi** chưa (dùng mạng di động 4G/5G sẽ không bật được nút này). Nếu không có Wi-Fi nhà, bạn có thể bắt tạm Wi-Fi phát từ máy khác.',
  },
  {
    title: 'Lần sau mở lại bấm Kết nối nhanh không được?',
    fix: 'Vì lần cài trước ứng dụng đã tự tắt Gỡ lỗi không dây giúp bạn dùng VNeID / Ngân hàng. Bạn chỉ cần bật Wi-Fi → bật lại **Gỡ lỗi không dây** → bấm **Kết nối nhanh** (không cần nhập lại 6 số).',
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Cài Tiếng Việt có cần cắm máy tính hay Root điện thoại không?',
    a: 'Không cần. Bạn làm hoàn toàn ngay trên điện thoại Android (từ Android 11 trở lên) qua mạng Wi-Fi, không cần máy tính, không cần dây cáp và cũng không cần cài thêm bất kỳ ứng dụng trung gian nào khác.',
  },
  {
    q: 'Cài xong có mở được VNeID và các ứng dụng Ngân hàng như bình thường không?',
    a: 'Mở hoàn toàn bình thường. Ngay khi cài Tiếng Việt chạy xong 100%, ứng dụng sẽ tự động tắt lại chế độ Gỡ lỗi không dây để điện thoại của bạn dùng VNeID và Ngân hàng không gặp cảnh báo.',
  },
  {
    q: 'Khi có bản dịch mới tôi có phải lên trang web này tải lại từ đầu không?',
    a: 'Không cần tải lại. Bên trong ứng dụng đã có sẵn nút kiểm tra và cập nhật trực tiếp — khi có bản dịch mới hay phiên bản ứng dụng mới, bạn chỉ cần mở ứng dụng lên bấm cập nhật là xong.',
  },
  {
    q: 'Mỗi khi game Azur Promilia cập nhật phiên bản mới thì làm sao?',
    a: 'Trước khi cập nhật lớn của game trên cửa hàng, bạn mở ứng dụng Việt hóa bấm nút "Về bản gốc" (chỉ mất vài giây). Sau khi game cập nhật xong, bạn mở lại ứng dụng bấm "Cài Tiếng Việt" lại một lần là được.',
  },
  {
    q: 'Cài bản Việt hóa này có an toàn cho tài khoản game không?',
    a: 'Ứng dụng chỉ đổi phần chữ hiển thị sang Tiếng Việt ngay trên máy của bạn để dễ đọc cốt truyện và kỹ năng, hoàn toàn không can thiệp lối chơi hay máy chủ. Tuy nhiên vì đây là bản dịch tự làm của cộng đồng nên bạn hãy tự cân nhắc khi sử dụng.',
  },
  {
    q: 'Nếu muốn gỡ Tiếng Việt để quay lại tiếng Nhật ban đầu thì làm thế nào?',
    a: 'Trước khi cài, ứng dụng luôn tự cất giữ bản sao dữ liệu gốc trên máy bạn. Bất cứ lúc nào muốn quay lại tiếng Nhật nguyên bản, bạn chỉ cần mở ứng dụng và bấm nút "Về bản gốc".',
  },
];
