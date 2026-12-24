export default function NewsSection() {
  return (
      <section className="hm-news" id="hm-news" data-hm-dot="Tin tức">
        <div className="hm-wrap">
          <div className="hm-head hm-head--split">
            <div>
              <span className="hm-kicker">
                {"Kiến Thức & Tin Tức"}
              </span>
              {" "}
              <h2 className="hm-title" data-hm-split="">
                Blogs
              </h2>
            </div>
          </div>
          {" "}
          <div className="hm-tabs hm-tabs--scroll" role="tablist" data-hm-tabs="news">
            <span className="hm-tabs__pill" aria-hidden="true" style={{ "width": "102px" } as React.CSSProperties} />
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn is-active" data-target="hm-news-latest" aria-selected="true">
              Mới nhất
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-0" aria-selected="false">
              Công nghệ AI
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-1" aria-selected="false">
              Các phiên bản Update
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-2" aria-selected="false">
              {"Công nghệ & thị trường"}
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-3" aria-selected="false">
              Website
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-4" aria-selected="false">
              Kinh tế
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-5" aria-selected="false">
              Chức năng website
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-6" aria-selected="false">
              Kiến thức website
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-7" aria-selected="false">
              Hướng dẫn quản trị Website
            </button>
            {" "}
            <button type="button" role="tab" className="hm-tabs__btn" data-target="hm-news-8" aria-selected="false">
              Email Server
            </button>
          </div>
          {" "}
          <div className="hm-tabpanel is-active" id="hm-news-latest" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-news" title="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp">
                  <img src="/home/assets/df0804b98e1b.webp" width="800" height="560" alt="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 23/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-news" title="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp">
                      Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"Khám phá công nghệ web và chuyển đổi số giúp doanh nghiệp tối ưu chi phí, vận hành hiệu quả và tăng trưởng doanh thu bền vững cùng "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    {" ngay hôm nay."}
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-news" title="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Quốc Tùng Digital — Giải pháp thiết kế phần mềm riêng cho doanh nghiệp">
                  <img src="/home/assets/d8ac3dea2066.svg" width="800" height="560" alt="Hình ảnh nội dung mẫu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Chức năng website · 22/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Quốc Tùng Digital — Giải pháp thiết kế phần mềm riêng cho doanh nghiệp">
                      <span className="hm-brand">
                        Quốc Tùng Digital
                      </span>
                      {" — Giải pháp thiết kế phần mềm riêng cho doanh nghiệp"}
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay">
                  <img src="/home/assets/d8ac3dea2066.svg" width="800" height="560" alt="Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 22/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay">
                      Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026">
                  <img src="/home/assets/89bc766b434a.webp" width="800" height="560" alt="Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 22/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026">
                      Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026">
                  <img src="/home/assets/8eb9ce524d03.webp" width="800" height="560" alt="Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 21/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026">
                      Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá">
                  <img src="/home/assets/71c9a6da762a.webp" width="800" height="560" alt="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 20/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá">
                      Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp">
                  <img src="/home/assets/43a33f82cf9a.webp" width="800" height="560" alt="Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 19/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp">
                      Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-0" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-news" title="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp">
                  <img src="/home/assets/df0804b98e1b.webp" width="800" height="560" alt="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 23/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-news" title="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp">
                      Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"Khám phá công nghệ web và chuyển đổi số giúp doanh nghiệp tối ưu chi phí, vận hành hiệu quả và tăng trưởng doanh thu bền vững cùng "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    {" ngay hôm nay."}
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-news" title="Công nghệ web và chuyển đổi số: Chiến lược bứt phá cho doanh nghiệp">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026">
                  <img src="/home/assets/89bc766b434a.webp" width="800" height="560" alt="Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 22/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026">
                      Trí tuệ nhân tạo trong doanh nghiệp: Chiến lược vận hành hiệu quả 2026
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026">
                  <img src="/home/assets/8eb9ce524d03.webp" width="800" height="560" alt="Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 21/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026">
                      Tối ưu SEO Google: Bí quyết giúp doanh nghiệp bứt phá doanh thu 2026
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá">
                  <img src="/home/assets/71c9a6da762a.webp" width="800" height="560" alt="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 20/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá">
                      Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp">
                  <img src="/home/assets/43a33f82cf9a.webp" width="800" height="560" alt="Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 19/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp">
                      Cho thuê mẫu giao diện: Chiến lược tối ưu chi phí cho doanh nghiệp
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Thiết kế website chuyên nghiệp: Tối ưu chi phí và hiệu suất 2026">
                  <img src="/home/assets/039d3c5cefee.webp" width="800" height="560" alt="Thiết kế website chuyên nghiệp: Tối ưu chi phí và hiệu suất 2026" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 18/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Thiết kế website chuyên nghiệp: Tối ưu chi phí và hiệu suất 2026">
                      Thiết kế website chuyên nghiệp: Tối ưu chi phí và hiệu suất 2026
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Quốc Tùng Digital: Giải pháp số toàn diện cho doanh nghiệp 2026">
                  <img src="/home/assets/d8ac3dea2066.svg" width="800" height="560" alt="Hình ảnh nội dung mẫu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Công nghệ AI · 17/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Quốc Tùng Digital: Giải pháp số toàn diện cho doanh nghiệp 2026">
                      <span className="hm-brand">
                        Quốc Tùng Digital
                      </span>
                      : Giải pháp số toàn diện cho doanh nghiệp 2026
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-1" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-services" title="Update v3.0 Quốc Tùng Digital: Đột Phá Thiết Kế Website Và Giải Pháp Số">
                  <img src="/home/assets/93a69b6a795a.svg" width="800" height="560" alt="Hình ảnh nội dung mẫu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Các phiên bản Update · 04/11/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Update v3.0 Quốc Tùng Digital: Đột Phá Thiết Kế Website Và Giải Pháp Số">
                      {"Update v3.0 "}
                      <span className="hm-brand">
                        Quốc Tùng Digital
                      </span>
                      : Đột Phá Thiết Kế Website Và Giải Pháp Số
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"Khám phá bản cập nhật v3.0 từ "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    {" với trang quản trị website đột phá. Trải nghiệm tốc độ vượt trội, tích hợp AI hỗ trợ SEO và giao diện hiện đại."}
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-services" title="Update v3.0 Quốc Tùng Digital: Đột Phá Thiết Kế Website Và Giải Pháp Số">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Update v2.0 Quốc Tùng Digital: Đột Phá Thiết Kế Website Và Giải Pháp Số">
                  <img src="/home/assets/85ff070d50c4.svg" width="800" height="560" alt="Hình ảnh nội dung mẫu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Các phiên bản Update · 12/07/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Update v2.0 Quốc Tùng Digital: Đột Phá Thiết Kế Website Và Giải Pháp Số">
                      {"Update v2.0 "}
                      <span className="hm-brand">
                        Quốc Tùng Digital
                      </span>
                      : Đột Phá Thiết Kế Website Và Giải Pháp Số
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Update v1.0">
                  <img src="/home/assets/8993f014a5b9.webp" width="800" height="560" alt="Update v1.0" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Các phiên bản Update · 12/07/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Update v1.0">
                      Update v1.0
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-2" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-services" title="Thiết kế website chuẩn bảo mật trước thay đổi từ Google Chrome">
                  <img src="/home/assets/d76bfa636d65.webp" width="800" height="560" alt="Thiết kế website chuẩn bảo mật trước thay đổi từ Google Chrome" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    {"Công nghệ & thị trường · 06/12/2026"}
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Thiết kế website chuẩn bảo mật trước thay đổi từ Google Chrome">
                      Thiết kế website chuẩn bảo mật trước thay đổi từ Google Chrome
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"Thiết kế website chuyên nghiệp cần chuẩn bị gì khi Chrome chuẩn bị ngừng tin cậy chứng chỉ CA P-256 vào năm 2027? Xem ngay bài phân tích từ "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    .
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-services" title="Thiết kế website chuẩn bảo mật trước thay đổi từ Google Chrome">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-news" title="Công nghệ thay đổi chóng mặt: Bí quyết bứt phá cùng Quốc Tùng Digital">
                  <img src="/home/assets/4e7d85ce312f.svg" width="800" height="560" alt="Hình ảnh nội dung mẫu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    {"Công nghệ & thị trường · 06/12/2026"}
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-news" title="Công nghệ thay đổi chóng mặt: Bí quyết bứt phá cùng Quốc Tùng Digital">
                      {"Công nghệ thay đổi chóng mặt: Bí quyết bứt phá cùng "}
                      <span className="hm-brand">
                        Quốc Tùng Digital
                      </span>
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-news" title="Trí tuệ nhân tạo và bài học ứng dụng công nghệ cho doanh nghiệp">
                  <img src="/home/assets/d9500512fb21.webp" width="800" height="560" alt="Trí tuệ nhân tạo và bài học ứng dụng công nghệ cho doanh nghiệp" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    {"Công nghệ & thị trường · 06/12/2026"}
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-news" title="Trí tuệ nhân tạo và bài học ứng dụng công nghệ cho doanh nghiệp">
                      Trí tuệ nhân tạo và bài học ứng dụng công nghệ cho doanh nghiệp
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="An toàn AI: Bước ngoặt phát triển cho doanh nghiệp số">
                  <img src="/home/assets/f9f843bbb9e8.webp" width="800" height="560" alt="An toàn AI: Bước ngoặt phát triển cho doanh nghiệp số" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    {"Công nghệ & thị trường · 05/12/2026"}
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="An toàn AI: Bước ngoặt phát triển cho doanh nghiệp số">
                      An toàn AI: Bước ngoặt phát triển cho doanh nghiệp số
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-3" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-contact" title="Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay">
                  <img src="/home/assets/d8ac3dea2066.svg" width="800" height="560" alt="Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 22/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay">
                      Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"Giải pháp website tự động hóa từ "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    {" giúp doanh nghiệp tự động viết và đăng bài chuẩn SEO mỗi ngày mà không tốn chi phí thuê nhân sự. Tối ưu hóa lượt truy cập tự nhiên cho website của bạn ngay hôm nay."}
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-contact" title="Ngủ Dậy Là Website Đã Có Bài Viết Mới Chuẩn SEO – Không Cần Động Tay">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá 2026">
                  <img src="/home/assets/e9db3b2efa57.webp" width="800" height="560" alt="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá 2026" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 13/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá 2026">
                      Thiết kế website chuyên nghiệp: Xu hướng và giải pháp bứt phá 2026
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="UX UI là gì? Bí quyết tối ưu trải nghiệm và giao diện cho website chuyên nghiệp">
                  <img src="/home/assets/5558dec8ce8a.webp" width="800" height="560" alt="UX UI là gì? Bí quyết tối ưu trải nghiệm và giao diện cho website chuyên nghiệp" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 06/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="UX UI là gì? Bí quyết tối ưu trải nghiệm và giao diện cho website chuyên nghiệp">
                      UX UI là gì? Bí quyết tối ưu trải nghiệm và giao diện cho website chuyên nghiệp
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Thiết kế website chuẩn UX UI: Bí quyết giữ chân khách hàng hiệu quả">
                  <img src="/home/assets/41b7bf8683b7.webp" width="800" height="560" alt="Thiết kế website chuẩn UX UI: Bí quyết giữ chân khách hàng hiệu quả" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 06/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Thiết kế website chuẩn UX UI: Bí quyết giữ chân khách hàng hiệu quả">
                      Thiết kế website chuẩn UX UI: Bí quyết giữ chân khách hàng hiệu quả
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Minimalist Website – Khi sự tối giản trở thành sức mạnh trong thiết kế hiện đại">
                  <img src="/home/assets/8d6980d464d8.webp" width="800" height="560" alt="Minimalist Website – Khi sự tối giản trở thành sức mạnh trong thiết kế hiện đại" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 24/04/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Minimalist Website – Khi sự tối giản trở thành sức mạnh trong thiết kế hiện đại">
                      Minimalist Website – Khi sự tối giản trở thành sức mạnh trong thiết kế hiện đại
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-feedback" title="Lời ngỏ đến quý khách hàng thân mến !">
                  <img src="/home/assets/2152f9d5c6fd.webp" width="800" height="560" alt="Lời ngỏ đến quý khách hàng thân mến !" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 08/05/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-feedback" title="Lời ngỏ đến quý khách hàng thân mến !">
                      Lời ngỏ đến quý khách hàng thân mến !
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-packages" title="Dựa vào đâu để định giá chi phí thiết kế website">
                  <img src="/home/assets/05dfc551be05.webp" width="800" height="560" alt="Dựa vào đâu để định giá chi phí thiết kế website" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Website · 08/05/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-packages" title="Dựa vào đâu để định giá chi phí thiết kế website">
                      Dựa vào đâu để định giá chi phí thiết kế website
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-4" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-contact" title="Người Việt dành 13 giờ mỗi tuần và chi số tiền “khủng” cho việc này">
                  <img src="/home/assets/483554d18b08.webp" width="800" height="560" alt="Người Việt dành 13 giờ mỗi tuần và chi số tiền “khủng” cho việc này" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kinh tế · 26/07/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Người Việt dành 13 giờ mỗi tuần và chi số tiền “khủng” cho việc này">
                      Người Việt dành 13 giờ mỗi tuần và chi số tiền “khủng” cho việc này
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    Người Việt dành 13 tiếng/tuần để xem livestream bán hàng và lượng người mua sắm qua Internet hằng tuần ở Việt Nam đạt vị trí thứ 11 toàn cầu...
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-contact" title="Người Việt dành 13 giờ mỗi tuần và chi số tiền “khủng” cho việc này">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-5" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-services" title="Quốc Tùng Digital — Giải pháp thiết kế phần mềm riêng cho doanh nghiệp">
                  <img src="/home/assets/51ff8ffd7536.svg" width="800" height="560" alt="Hình ảnh nội dung mẫu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Chức năng website · 22/12/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Quốc Tùng Digital — Giải pháp thiết kế phần mềm riêng cho doanh nghiệp">
                      <span className="hm-brand">
                        Quốc Tùng Digital
                      </span>
                      {" — Giải pháp thiết kế phần mềm riêng cho doanh nghiệp"}
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"Khám phá giải pháp thiết kế phần mềm riêng tại "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    . Chúng tôi cung cấp công cụ quản trị tối ưu, tương thích đa nền tảng, giúp doanh nghiệp vận hành hiệu quả.
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-services" title="Quốc Tùng Digital — Giải pháp thiết kế phần mềm riêng cho doanh nghiệp">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Lý Do Tại Sao Website Phải Làm Responsive ?">
                  <img src="/home/assets/0ebdfb2e6f20.webp" width="800" height="560" alt="Lý Do Tại Sao Website Phải Làm Responsive ?" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Chức năng website · 20/07/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Lý Do Tại Sao Website Phải Làm Responsive ?">
                      Lý Do Tại Sao Website Phải Làm Responsive ?
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Bảo mật SSL có quan trọng với website không ?">
                  <img src="/home/assets/e84378589e78.webp" width="800" height="560" alt="Bảo mật SSL có quan trọng với website không ?" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Chức năng website · 20/07/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Bảo mật SSL có quan trọng với website không ?">
                      Bảo mật SSL có quan trọng với website không ?
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-6" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-feedback" title="🚨 90% Khách hàng đang hiểu sai về hosting – sự thật có thể khiến bạn mất khách mỗi ngày">
                  <img src="/home/assets/3d4218f3af05.webp" width="800" height="560" alt="🚨 90% Khách hàng đang hiểu sai về hosting – sự thật có thể khiến bạn mất khách mỗi ngày" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kiến thức website · 30/04/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-feedback" title="🚨 90% Khách hàng đang hiểu sai về hosting – sự thật có thể khiến bạn mất khách mỗi ngày">
                      🚨 90% Khách hàng đang hiểu sai về hosting – sự thật có thể khiến bạn mất khách mỗi ngày
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"90% người chọn sai hosting vì nghĩ dung lượng quyết định tốc độ. "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    {" phân tích yếu tố thật sự giúp website chạy nhanh và mượt."}
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-feedback" title="🚨 90% Khách hàng đang hiểu sai về hosting – sự thật có thể khiến bạn mất khách mỗi ngày">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Web App là gì? Những ứng dụng bạn vẫn dùng mỗi ngày mà không hề hay biết">
                  <img src="/home/assets/23c7267231bc.webp" width="800" height="560" alt="Web App là gì? Những ứng dụng bạn vẫn dùng mỗi ngày mà không hề hay biết" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kiến thức website · 25/04/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Web App là gì? Những ứng dụng bạn vẫn dùng mỗi ngày mà không hề hay biết">
                      Web App là gì? Những ứng dụng bạn vẫn dùng mỗi ngày mà không hề hay biết
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Nhu Cầu Thiết Yếu Của Việc Thiết Kế Website, Logo, Name Card Cho Doanh Nghiệp">
                  <img src="/home/assets/7ca774763353.webp" width="800" height="560" alt="Nhu Cầu Thiết Yếu Của Việc Thiết Kế Website, Logo, Name Card Cho Doanh Nghiệp" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kiến thức website · 30/11/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Nhu Cầu Thiết Yếu Của Việc Thiết Kế Website, Logo, Name Card Cho Doanh Nghiệp">
                      Nhu Cầu Thiết Yếu Của Việc Thiết Kế Website, Logo, Name Card Cho Doanh Nghiệp
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Thiết Kế Website Theo Yêu Cầu – Không Chỉ Là Làm Theo Yêu Cầu">
                  <img src="/home/assets/178d626e790f.webp" width="800" height="560" alt="Thiết Kế Website Theo Yêu Cầu – Không Chỉ Là Làm Theo Yêu Cầu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kiến thức website · 28/05/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Thiết Kế Website Theo Yêu Cầu – Không Chỉ Là Làm Theo Yêu Cầu">
                      Thiết Kế Website Theo Yêu Cầu – Không Chỉ Là Làm Theo Yêu Cầu
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Tại sao lại chọn Quốc Tùng Digital để gửi gắm niềm tin của bạn !">
                  <img src="/home/assets/4e7d85ce312f.svg" width="800" height="560" alt="Hình ảnh nội dung mẫu" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kiến thức website · 07/05/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Tại sao lại chọn Quốc Tùng Digital để gửi gắm niềm tin của bạn !">
                      {"Tại sao lại chọn "}
                      <span className="hm-brand">
                        Quốc Tùng Digital
                      </span>
                      {" để gửi gắm niềm tin của bạn !"}
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="7 lợi ích vàng của thiết kế website đối với doanh nghiệp trong thời đại số">
                  <img src="/home/assets/9b8835283338.webp" width="800" height="560" alt="7 lợi ích vàng của thiết kế website đối với doanh nghiệp trong thời đại số" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kiến thức website · 04/05/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="7 lợi ích vàng của thiết kế website đối với doanh nghiệp trong thời đại số">
                      7 lợi ích vàng của thiết kế website đối với doanh nghiệp trong thời đại số
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-services" title="Nên Lựa Chọn Thiết Kế Website Bằng Code Tay Hay CMS?">
                  <img src="/home/assets/8b371a87b8e6.webp" width="800" height="560" alt="Nên Lựa Chọn Thiết Kế Website Bằng Code Tay Hay CMS?" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Kiến thức website · 30/07/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-services" title="Nên Lựa Chọn Thiết Kế Website Bằng Code Tay Hay CMS?">
                      Nên Lựa Chọn Thiết Kế Website Bằng Code Tay Hay CMS?
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-7" data-hm-panel="news" role="tabpanel">
            <div className="hm-posts">
              <article className="hm-post hm-post--lead">
                <a className="hm-post__img" href="#hm-contact" title="Hướng dẫn chi tiết cách nhập các thẻ SEO theo tiêu chuẩn Google (Cập nhật 2026)">
                  <img src="/home/assets/c6de6129580e.webp" width="800" height="560" alt="Hướng dẫn chi tiết cách nhập các thẻ SEO theo tiêu chuẩn Google (Cập nhật 2026)" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Hướng dẫn quản trị Website · 02/07/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Hướng dẫn chi tiết cách nhập các thẻ SEO theo tiêu chuẩn Google (Cập nhật 2026)">
                      Hướng dẫn chi tiết cách nhập các thẻ SEO theo tiêu chuẩn Google (Cập nhật 2026)
                    </a>
                  </h3>
                  {" "}
                  <p className="hm-post__desc">
                    {"Khi thiết kế website tại "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    , khách hàng sẽ được cung cấp phần nhập SEO Title, SEO Keywords và SEO Description cho từng trang. Đây là những thông tin quan trọng giúp Google hiểu nội dung website, tăng khả năng xuất hiện trên kết quả tìm kiếm và thu hút nhiều lượt truy cập hơn.
                  </p>
                  {" "}
                  <a className="hm-post__more" href="#hm-contact" title="Hướng dẫn chi tiết cách nhập các thẻ SEO theo tiêu chuẩn Google (Cập nhật 2026)">
                    <span>
                      Xem chi tiết
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Hướng dẫn xóa Cookie và Cache ">
                  <img src="/home/assets/f76412aa11c4.webp" width="800" height="560" alt="Hướng dẫn xóa Cookie và Cache " loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Hướng dẫn quản trị Website · 18/01/2026
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Hướng dẫn xóa Cookie và Cache ">
                      {"Hướng dẫn xóa Cookie và Cache "}
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Xử lý - Tối ưu dung lượng hình ảnh khi upload lên Website">
                  <img src="/home/assets/f8d8b0c7e4e4.webp" width="800" height="560" alt="Xử lý - Tối ưu dung lượng hình ảnh khi upload lên Website" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Hướng dẫn quản trị Website · 02/05/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Xử lý - Tối ưu dung lượng hình ảnh khi upload lên Website">
                      Xử lý - Tối ưu dung lượng hình ảnh khi upload lên Website
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Quản lý Sản Phẩm của website">
                  <img src="/home/assets/099eb26b1b08.webp" width="800" height="560" alt="Quản lý Sản Phẩm của website" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Hướng dẫn quản trị Website · 28/04/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Quản lý Sản Phẩm của website">
                      Quản lý Sản Phẩm của website
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Cách upload hình ảnh trong nội dung bài viết">
                  <img src="/home/assets/19c433a8acc1.webp" width="800" height="560" alt="Cách upload hình ảnh trong nội dung bài viết" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Hướng dẫn quản trị Website · 25/04/2025
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Cách upload hình ảnh trong nội dung bài viết">
                      Cách upload hình ảnh trong nội dung bài viết
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Thẻ heading là gì trong website? Cách viết thế nào cho chuẩn SEO?">
                  <img src="/home/assets/fe64785aeec8.webp" width="800" height="560" alt="Thẻ heading là gì trong website? Cách viết thế nào cho chuẩn SEO?" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Hướng dẫn quản trị Website · 16/11/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Thẻ heading là gì trong website? Cách viết thế nào cho chuẩn SEO?">
                      Thẻ heading là gì trong website? Cách viết thế nào cho chuẩn SEO?
                    </a>
                  </h3>
                </div>
              </article>
              {" "}
              <article className="hm-post">
                <a className="hm-post__img" href="#hm-contact" title="Hướng dẫn tạo mật khẩu ứng dụng cho Gmail và cấu hình vào Website">
                  <img src="/home/assets/ce80e0772361.webp" width="800" height="560" alt="Hướng dẫn tạo mật khẩu ứng dụng cho Gmail và cấu hình vào Website" loading="lazy" decoding="async" />
                </a>
                {" "}
                <div className="hm-post__body">
                  <span className="hm-post__meta">
                    Hướng dẫn quản trị Website · 04/09/2024
                  </span>
                  {" "}
                  <h3 className="hm-post__title">
                    <a href="#hm-contact" title="Hướng dẫn tạo mật khẩu ứng dụng cho Gmail và cấu hình vào Website">
                      Hướng dẫn tạo mật khẩu ứng dụng cho Gmail và cấu hình vào Website
                    </a>
                  </h3>
                </div>
              </article>
            </div>
            {" "}
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-tabpanel" id="hm-news-8" data-hm-panel="news" role="tabpanel">
            <div className="hm-center">
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-magnetic="">
                <span>
                  Xem tất cả
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>
  );
}
