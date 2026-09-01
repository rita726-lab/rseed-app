import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RSEED — データを外に出さないAIの工房",
  description:
    "RSEEDは、ローカルAIによる動画制作・導入支援・データ分析を、小さく丁寧に行う工房です。",
};

const css = `
  .ab-root{--bg:#FAFAF7;--card:#FFFFFF;--ink:#17181A;--sub:#6B6F76;--line:#E8E8E3;
    --green:#3E7C4F;--green-deep:#2C5A38;--green-soft:#EAF3ED;
    background:var(--bg);color:var(--ink);
    font-family:'Zen Kaku Gothic New','Inter','Hiragino Sans',sans-serif;
    line-height:1.9;-webkit-font-smoothing:antialiased;min-height:100vh}
  .ab-root *{box-sizing:border-box;margin:0;padding:0}
  .ab-wrap{max-width:1040px;margin:0 auto;padding:0 24px}
  .ab-nav{position:sticky;top:0;background:rgba(250,250,247,.85);backdrop-filter:blur(12px);
    border-bottom:1px solid var(--line);z-index:10}
  .ab-nav-in{max-width:1040px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between}
  .ab-logo{font-weight:800;font-size:18px;letter-spacing:.06em;text-decoration:none;color:var(--ink)}
  .ab-logo span{color:var(--green)}
  .ab-links{display:flex;gap:24px}
  .ab-links a{font-size:13px;font-weight:500;color:var(--sub);text-decoration:none}
  .ab-links a:hover{color:var(--ink)}
  .ab-header{padding:110px 0 90px}
  .ab-badge{display:inline-block;background:var(--green-soft);color:var(--green-deep);font-size:12px;
    font-weight:700;border-radius:999px;padding:6px 16px;letter-spacing:.05em;margin-bottom:24px}
  .ab-h1{font-size:clamp(34px,6vw,58px);font-weight:900;line-height:1.35;letter-spacing:.01em}
  .ab-h1 .grad{background:linear-gradient(120deg,#3E7C4F,#5FA36F);-webkit-background-clip:text;background-clip:text;color:transparent}
  .ab-lead{margin-top:26px;font-size:16px;color:var(--sub);max-width:560px}
  .ab-sec{padding:80px 0}
  .ab-label{font-size:12px;font-weight:800;letter-spacing:.22em;color:var(--green);margin-bottom:10px}
  .ab-h2{font-size:30px;font-weight:900;margin-bottom:40px;letter-spacing:.02em}
  .ab-services{display:grid;gap:20px}
  @media(min-width:720px){.ab-services{grid-template-columns:repeat(3,1fr)}}
  .ab-svc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:30px 26px;
    transition:transform .2s, box-shadow .2s}
  .ab-svc:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(23,24,26,.08)}
  .ab-no{font-weight:800;font-size:13px;color:var(--green);letter-spacing:.15em}
  .ab-svc h3{font-size:19px;font-weight:700;margin:10px 0 10px}
  .ab-svc>p{font-size:13.5px;color:var(--sub)}
  .ab-list{list-style:none;margin-top:16px;border-top:1px solid var(--line);padding-top:14px}
  .ab-list li{font-size:12.5px;color:var(--sub);padding:4px 0 4px 22px;position:relative}
  .ab-list li::before{content:"✓";color:var(--green);position:absolute;left:2px;font-weight:700}
  .ab-promise{background:var(--ink);color:#F2F2EE;border-radius:24px;padding:52px 44px;position:relative;overflow:hidden}
  .ab-promise::after{content:"🌱";position:absolute;right:28px;bottom:18px;font-size:64px;opacity:.18}
  .ab-promise .ab-label{color:#7FBF8E}
  .ab-promise .ab-h2{color:#fff;margin-bottom:16px;font-size:24px}
  .ab-promise p{font-size:14.5px;color:#C9CCC6;max-width:620px}
  .ab-flow{list-style:none;counter-reset:step;display:grid;gap:16px}
  @media(min-width:720px){.ab-flow{grid-template-columns:repeat(4,1fr)}}
  .ab-flow li{counter-increment:step;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:26px 22px}
  .ab-flow li::before{content:"0" counter(step);font-weight:800;font-size:13px;color:var(--green);letter-spacing:.15em}
  .ab-flow b{display:block;font-size:15.5px;font-weight:700;margin:8px 0 6px}
  .ab-flow span{font-size:12.5px;color:var(--sub)}
  .ab-writing{display:flex;flex-wrap:wrap;align-items:center;gap:24px;justify-content:space-between;
    background:var(--green-soft);border-radius:24px;padding:44px}
  .ab-writing p{font-size:14.5px;color:var(--green-deep);max-width:480px}
  .ab-btn{display:inline-block;background:var(--ink);color:#fff;border-radius:999px;padding:14px 34px;
    font-size:14px;font-weight:700;text-decoration:none;transition:opacity .2s}
  .ab-btn:hover{opacity:.8}
  .ab-contact{text-align:center;padding-bottom:100px}
  .ab-contact p{color:var(--sub);font-size:14.5px;margin-bottom:24px}
  .ab-mail{font-size:clamp(20px,3.4vw,30px);font-weight:800;color:var(--green);text-decoration:none}
  .ab-mail:hover{text-decoration:underline}
  .ab-footer{border-top:1px solid var(--line);padding:36px 0;text-align:center;font-size:12px;color:var(--sub)}
`;

export default function AboutPage() {
  return (
    <div className="ab-root">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <nav className="ab-nav">
        <div className="ab-nav-in">
          <a className="ab-logo" href="/about" aria-label="RSEED">
            <svg width="132" height="34" viewBox="0 0 220 56" style={{ display: "block" }}>
              <g transform="translate(2,2)">
                <rect x="0" y="0" width="52" height="52" rx="15" fill="#3E7C4F" />
                <text x="13" y="39" fontFamily="Inter,sans-serif" fontWeight="800" fontSize="32" fill="#fff">R</text>
                <path d="M37 17 C37 10 42 7 47 8 C46 14 42 17 37 17 Z" fill="#9FD3AC" />
              </g>
              <text x="68" y="40" fontFamily="Inter,sans-serif" fontWeight="800" fontSize="28" letterSpacing="2" fill="#17181A">RSEED</text>
            </svg>
          </a>
          <div className="ab-links">
            <a href="#services">Services</a>
            <a href="#flow">Process</a>
            <a href="#writing">Writing</a>
            <a href="#contact">Contact</a>
            <a href="/">アプリへ →</a>
          </div>
        </div>
      </nav>

      <header className="ab-wrap ab-header">
        <span className="ab-badge">🌱 ローカルAIの工房</span>
        <h1 className="ab-h1">
          データを外に出さない。<br />
          <span className="grad">それでも、AIは使える。</span>
        </h1>
        <p className="ab-lead">
          RSEEDは、お預かりしたデータをインターネットに送らず、手元の機械の中だけで処理するAIの工房です。小さな道具を、確かめながら、ひとつずつ。
        </p>
      </header>

      <section className="ab-wrap ab-sec" id="services">
        <p className="ab-label">SERVICES</p>
        <h2 className="ab-h2">仕事</h2>
        <div className="ab-services">
          <div className="ab-svc">
            <span className="ab-no">01</span>
            <h3>AI動画制作</h3>
            <p>SNS向けのショート動画を、生成AIで制作します。</p>
            <ul className="ab-list">
              <li>企画・構成のご相談から</li>
              <li>多数を試作し、良いものだけを高品質で仕上げる方式</li>
              <li>修正対応を含めた納品</li>
              <li>AI生成である旨は必ず明記</li>
            </ul>
          </div>
          <div className="ab-svc">
            <span className="ab-no">02</span>
            <h3>ローカルAI導入支援</h3>
            <p>クラウドに出せないデータのためのAI環境づくりを伴走します。</p>
            <ul className="ab-list">
              <li>用途に合わせた機材・モデルの選定</li>
              <li>買う前の検証(本当に動くか・いくらかかるか)</li>
              <li>導入後の運用設計(無人バッチ・監視・バックアップ)</li>
              <li>クラウドで十分な場合は、そうお伝えします</li>
            </ul>
          </div>
          <div className="ab-svc">
            <span className="ab-no">03</span>
            <h3>会話データ分析</h3>
            <p>数十万件規模の会話ログを、外部に出さずに分類・集計します。</p>
            <ul className="ab-list">
              <li>分類の物差し(タグ定義)づくりから</li>
              <li>人の手で検証し、一致率を測ってからAIに任せる二段構え</li>
              <li>結果は集計レポートで納品</li>
              <li>元データがお手元から出ることはありません</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="ab-wrap ab-sec">
        <div className="ab-promise">
          <p className="ab-label">OUR PROMISE</p>
          <h2 className="ab-h2">約束していること</h2>
          <p>
            分析をお引き受けしたデータは、ローカル環境だけで処理し、外部のAIサービスには送信しません。できないことは、できないとお伝えします。AIの限界も含めて、正直に。
          </p>
        </div>
      </section>

      <section className="ab-wrap ab-sec" id="flow">
        <p className="ab-label">PROCESS</p>
        <h2 className="ab-h2">進め方</h2>
        <ol className="ab-flow">
          <li><b>お話を聞く</b><span>何に困っているか、データはどこにあるか。メールのやり取りから始めます。</span></li>
          <li><b>小さく試す</b><span>いきなり全部やりません。少量のサンプルで「本当にできるか」を確かめます。</span></li>
          <li><b>確かめながら本番</b><span>途中経過を見ていただきながら。想定と違えば、その場で直します。</span></li>
          <li><b>記録ごと納品</b><span>何をどう処理したかの記録ごとお渡しします。あとから検証できる形で。</span></li>
        </ol>
      </section>

      <section className="ab-wrap ab-sec" id="writing">
        <div className="ab-writing">
          <div>
            <p className="ab-label">WRITING</p>
            <h2 className="ab-h2" style={{ marginBottom: 12 }}>記録</h2>
            <p>検証したこと、失敗したこと、直したこと。作業の記録をnoteに書いています。</p>
          </div>
          <a className="ab-btn" href="https://note.com/aoki722" target="_blank" rel="noopener noreferrer">
            note を読む →
          </a>
        </div>
      </section>

      <section className="ab-wrap ab-contact" id="contact">
        <p className="ab-label">CONTACT</p>
        <h2 className="ab-h2">連絡</h2>
        <p>お仕事のご相談・ご質問はメールでどうぞ。</p>
        <a className="ab-mail" href="mailto:contact@rseed.xyz">contact@rseed.xyz</a>
      </section>

      <footer className="ab-footer">© 2026 RSEED 🌱</footer>
    </div>
  );
}
