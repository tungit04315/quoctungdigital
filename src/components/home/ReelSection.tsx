export default function ReelSection() {
  return (
      <section className="hm-reel" id="hm-reel" data-hm-dot="Phim">
        <div className="hm-reel__pin">
          <div className="hm-reel__frame">
            <video className="hm-reel__video" preload="none" playsInline muted loop data-src="" data-src-mobile="" poster="/home/assets/f13a5c3ba8c5.svg" />
            {" "}
            <div className="hm-reel__label">
              <span className="hm-reel__play">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              {" "}
              <span>
                Phim giới thiệu
              </span>
            </div>
          </div>
        </div>
      </section>
  );
}
