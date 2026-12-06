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
    title: 'Tải sẵn game bản Nhật, chừa bộ nhớ và bật Wi-Fi',
    bullets: [
      'Cài sẵn game **Azur Promilia (bản tiếng Nhật · JP)** ở bộ nhớ chính trên điện thoại Android 11 trở lên (không cài trong Không gian thứ 2 / Dual App).',
      'Mở game vào tới màn hình chính để game tải xong dữ liệu rồi **vuốt thoát hẳn game** khỏi đa nhiệm. Chừa trống ít nhất **2–3 GB** bộ nhớ máy để sao lưu bản gốc an toàn.',
      'Bật **Wi-Fi** trên điện thoại (chỉ cần Wi-Fi trong lúc cài Tiếng Việt; cài xong bạn tắt Wi-Fi chơi bằng 4G/5G bình thường).',
    ],
    note: 'Nếu trong game bạn chọn gói tải Cơ bản (Basic ~6.5 GB) thay vì gói Đầy đủ (~22 GB), chỉ cần giữ Wi-Fi có Internet khi bấm Cài Tiếng Việt — ứng dụng từ v1.1.1.8 trở đi sẽ tự tải bổ sung khoảng 20 MB tệp mở rộng còn thiếu.',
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
      'Mở **Cài đặt** của điện thoại → vào **Giới thiệu về điện thoại** → chạm liên tiếp **7 lần** vào dòng **Số bản dựng** (với máy Xiaomi thì chạm 7 lần vào **Phiên bản HyperOS / MIUI**; Samsung thì vào **Thông tin phần mềm → Số hiệu bản tạo**).',
      'Quay ra mở mục **Tùy chọn nhà phát triển** vừa xuất hiện → tìm và gạt bật **Gỡ lỗi không dây**, sau đó chọn **Cho phép**.',
    ],
    note: 'Nếu bạn dùng máy Xiaomi, OPPO / Realme / OnePlus, Samsung One UI 6+ hoặc nubia / RedMagic, nhớ xem thêm bảng lưu ý từng hãng máy ngay bên dưới bước 5.',
  },
  {
    num: '04',
    title: 'Nhập mã 6 chữ số để kết nối (chỉ làm 1 lần đầu tiên)',
    bullets: [
      'Mở ứng dụng **Azur Việt Hóa**, bấm **Cho phép thông báo**, rồi bấm nút **Ghép đôi qua thông báo** để mở sang màn hình **Gỡ lỗi không dây**.',
      'Chạm vào dòng **"Ghép nối thiết bị bằng mã ghép nối"** để điện thoại hiện lên **mã gồm 6 chữ số**.',
      'Giữ nguyên màn hình đang hiện 6 số đó, kéo thanh thông báo từ mép trên màn hình xuống và nhập 6 số vào ô của ứng dụng.',
    ],
    note: 'Đừng bấm nút quay lại làm đóng bảng 6 số trước khi nhập xong vì máy sẽ tự đổi sang mã khác. Nếu máy không hiện thanh thông báo, bạn có thể Chia đôi màn hình để nhập vào mục "Nhập cổng thủ công" (chú ý Cổng ghép nằm ngay dưới mã 6 số). Từ lần sau bạn chỉ cần bấm "Kết nối nhanh".',
  },
  {
    num: '05',
    title: 'Bấm Cài Tiếng Việt, tạo lối tắt và vào chơi',
    bullets: [
      'Quay lại màn hình chính của ứng dụng **Azur Việt Hóa**, đảm bảo game đã thoát hẳn, bấm nút **[ Cài Việt hoá ngay ]** và giữ màn hình sáng khoảng 20–40 giây đến 100%.',
      'Cài xong ứng dụng sẽ tự tắt lại chế độ gỡ lỗi để bạn mở **VNeID và Ngân hàng** bình thường. Hãy tạo thêm lối tắt **Azur VH** ngoài màn hình chính để mở game an toàn mỗi ngày (không cần bật gỡ lỗi).',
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
    tip: 'Trong **Tùy chọn nhà phát triển**, bạn kéo xuống bật thêm dòng **"Gỡ lỗi USB (Cài đặt bảo mật)"**, bật Thông báo nổi và đặt Pin của ứng dụng thành **"Không hạn chế"** thì mới chép Tiếng Việt vào game ổn định.',
  },
  {
    oem: 'OPPO · Realme · OnePlus',
    os: 'ColorOS / OxygenOS / RealmeUI',
    tip: 'Trong **Tùy chọn nhà phát triển**, kéo xuống dòng **cuối cùng** của trang và gạt bật **"Tắt giám sát quyền"** (Disable permission monitoring), rồi tắt – bật lại Gỡ lỗi không dây một lần.',
  },
  {
    oem: 'Samsung Galaxy',
    os: 'One UI 6 trở lên',
    tip: 'Dòng **Số hiệu bản tạo** nằm trong *Thông tin điện thoại → Thông tin phần mềm*. Nếu nút **Gỡ lỗi không dây** bị làm mờ không gạt được, vào **Cài đặt → Bảo mật và quyền riêng tư → Trình tự động chặn (Auto Blocker)** tắt tạm trong lúc cài.',
  },
  {
    oem: 'nubia · RedMagic · Vivo · iQOO',
    os: 'RedMagic OS / FuntouchOS / OriginOS',
    tip: 'Đặt Pin của ứng dụng **Azur Việt Hóa** thành **"Không hạn chế"** để hệ thống không tự ngắt kết nối khi bạn chuyển qua lại màn hình Cài đặt, và giữ màn hình sáng trong lúc cài.',
  },
  {
    oem: 'Google Pixel · ROG · Hãng khác',
    os: 'Android 11+ mặc định',
    tip: 'Không cần bật thêm nút phụ nào — chỉ cần kết nối **Wi-Fi**, bật Gỡ lỗi không dây và cho phép ứng dụng hiện thông báo để nhập mã 6 số.',
  },
];

export interface CommonTrouble {
  title: string;
  fix: string;
}

export const COMMON_TROUBLES: CommonTrouble[] = [
  {
    title: 'Báo lỗi thiếu tệp tài nguyên (E-GAME-INCOMPLETE) hoặc lỗi No such file or directory?',
    fix: 'Xảy ra khi game chưa tải xong dữ liệu vào màn hình chính, hoặc bạn chọn **gói Cơ bản (Basic ~6.5 GB)** thay vì gói Đầy đủ (~22 GB). Hãy mở game vào màn hình chính rồi thoát hẳn game, sau đó giữ **Wi-Fi có Internet** và bấm Cài lại bằng Launcher **v1.1.1.8 trở lên** để app tự tải bổ sung ~20 MB tệp mở rộng còn thiếu.',
  },
  {
    title: 'Nhập mã 6 số nhưng xoay vòng không kết nối được hoặc quá 60 giây?',
    fix: 'Do bảng 6 số bị đóng trước khi nhập xong nên mã đã đổi, hoặc mạng Wi-Fi chặn dò cổng tự động. Mở lại bảng 6 số, **để nguyên trên màn hình**, kéo thanh thông báo xuống gõ 6 số ngay trên đó — hoặc **Chia đôi màn hình** rồi nhập Cổng ghép (ngay dưới mã 6 số) + Mã 6 số ở mục **Nhập cổng thủ công**.',
  },
  {
    title: 'Bấm cài bị báo thiếu quyền (E-ADB-PERM) trên máy Xiaomi / OPPO / Realme / OnePlus?',
    fix: 'Máy Xiaomi cần bật thêm **"Gỡ lỗi USB (Cài đặt bảo mật)"**; máy OPPO / Realme / OnePlus cần kéo xuống cuối trang bật **"Tắt giám sát quyền"** trong Tùy chọn nhà phát triển, sau đó tắt rồi bật lại Gỡ lỗi không dây.',
  },
  {
    title: 'Không gạt bật được công tắc Gỡ lỗi không dây?',
    fix: 'Kiểm tra điện thoại đã kết nối **Wi-Fi** chưa (4G/5G không bật được nút này). Nếu đang dùng **Samsung One UI 6+**, vào *Cài đặt → Bảo mật & quyền riêng tư* tắt tạm **Trình tự động chặn (Auto Blocker)**.',
  },
  {
    title: 'Bị ngắt kết nối giữa chừng hoặc báo thiếu dung lượng?',
    fix: 'Giải phóng thêm ít nhất **2–3 GB** bộ nhớ máy, đặt Pin của launcher là **Không hạn chế** và giữ màn hình sáng trong 20–40 giây lúc cài. Nếu cài bị ngắt giữa chừng, mở app bấm thanh cảnh báo vàng **Khôi phục lại lần cài bị gián đoạn** rồi cài lại.',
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
    q: 'Mình chỉ tải gói Cơ bản (Basic ~6.5 GB) trong game thì có cài Việt hóa được không?',
    a: 'Được! Từ Launcher Android v1.1.1.8 trở đi, ứng dụng tự phát hiện 5 tệp giao diện thuộc gói mở rộng (~20 MB) nếu máy bạn chưa tải gói Đầy đủ (~22 GB) và tự tải bổ sung bản gốc chuẩn từ máy chủ Yostar khi có Wi-Fi, giúp cài trọn vẹn 31/31 tệp mà không bắt bạn phải tải hết 22 GB.',
  },
  {
    q: 'Cài xong có mở được VNeID và các ứng dụng Ngân hàng như bình thường không?',
    a: 'Mở hoàn toàn bình thường. Ngay khi cài Tiếng Việt chạy xong 100%, ứng dụng sẽ tự động tắt lại chế độ Gỡ lỗi không dây để điện thoại của bạn dùng VNeID và Ngân hàng không gặp cảnh báo.',
  },
  {
    q: 'Khi có bản dịch mới tôi có phải lên trang web này tải lại từ đầu không?',
    a: 'Không cần tải lại. Bên trong ứng dụng đã có sẵn nút kiểm tra và cập nhật trực tiếp — khi có bản dịch mới hay phiên bản ứng dụng mới, bạn chỉ cần mở ứng dụng lên bấm cập nhật ngay trong app là xong.',
  },
  {
    q: 'Mỗi khi game Azur Promilia cập nhật phiên bản mới thì làm sao?',
    a: 'Trước khi cập nhật lớn của game trên cửa hàng, bạn mở ứng dụng Việt hóa bấm nút "Về bản gốc" (chỉ mất vài giây). Sau khi game cập nhật xong, bạn mở lại ứng dụng bấm "Cài Tiếng Việt" lại một lần là được.',
  },
  {
    q: 'Cài bản Việt hóa này có an toàn cho tài khoản game không?',
    a: 'Ứng dụng chỉ đổi phần chữ hiển thị sang Tiếng Việt ngay trên máy của bạn để dễ đọc cốt truyện và kỹ năng, luôn kiểm tra toàn vẹn SHA-256 và giữ bản sao gốc, hoàn toàn không can thiệp lối chơi hay máy chủ. Tuy nhiên vì đây là bản dịch cộng đồng không chính thức nên bạn hãy tự cân nhắc và luôn đưa về bản gốc trước khi cập nhật lớn.',
  },
  {
    q: 'Nếu muốn gỡ Tiếng Việt để quay lại tiếng Nhật ban đầu thì làm thế nào?',
    a: 'Trước khi cài, ứng dụng luôn tự cất giữ bản sao dữ liệu gốc trên máy bạn (và có thể tải lại tệp gốc chuẩn Yostar nếu cần). Bất cứ lúc nào muốn quay lại tiếng Nhật nguyên bản, bạn chỉ cần mở ứng dụng và bấm nút "Về bản gốc".',
  },
];
