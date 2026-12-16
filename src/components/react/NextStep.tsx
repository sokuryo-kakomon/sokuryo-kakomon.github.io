import { useEffect } from 'react';
import books from '../../data/books.json';
import siteJson from '../../data/site.json';

// 模擬試験の結果の「次の一手」。上に自社（有料プランの弱点分析）、下に PR を1つだけ（12-17 本人の可）。
// ・出し分けは端末の中の成績だけで決める。A8・Amazon のリンクに分野や点は付けない。
// ・評価の字（おすすめ・合格率）は書かない。書くのは本人の点の事実だけ。
// ・有料プランの間（<html data-plan="paid">）は PR を出さない。A8 のコードは書き換えずにそのまま出す。
// ・その分野の本が books.json の bunya に在れば本を1冊、無ければ講座の文字広告を1つ。
const A8 = "<A HREF=\"https://px.a8.net/svt/ejp?a8mat=4BGJFU+G2RNM+1NVU+64Z8Y\" rel=\"nofollow\">測量士補試験合格サイト 東京法経学院</A>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www10.a8.net/0.gif?a8mat=4BGJFU+G2RNM+1NVU+64Z8Y\" alt=\"\">";
const B = books as unknown as { items: Record<string, { asin: string; title: string; by?: string }>; bunya?: Record<string, string> };
const TAG = (siteJson as { amazonTag?: string }).amazonTag ?? '';

type Weak = { slug: string; name: string; got: number; of: number };
export default function NextStep({ weak, passed }: { weak?: Weak; passed: boolean }) {
  const paid = typeof document !== 'undefined' && document.documentElement.dataset.plan === 'paid';
  const bookKey = weak ? B.bunya?.[weak.slug] : undefined;
  const book = bookKey ? B.items[bookKey] : undefined;
  const pr = !paid && !passed && !!weak;
  useEffect(() => {
    const w = window as unknown as { __hit?: (k: string, e: string) => void };
    if (!paid) w.__hit?.('kekka:ai', 'show');
    if (pr) w.__hit?.('kekka:kouza', 'show');
  }, [paid, pr]);
  return (
    <div className="card p-5">
      <h2 className="text-lg mb-2">次の一手</h2>
      {paid ? (
        <p className="text-sm">弱い分野は <a href="/progress/">成績表の弱点まとめ</a> で、AI の弱点分析と一緒に見られます。</p>
      ) : (
        <p className="text-sm" data-hit="kekka:ai">解いた記録から弱い分野を並べ、AI が弱点を分析します（<a href="/ai/">有料プラン・月額980円</a>）。</p>
      )}
      {passed && (
        <p className="mt-4 pt-3 border-t border-line text-sm" data-hit="kekka:next">基準に届いています。測量士補・測量士の資格があると、土地家屋調査士試験の午前の部が免除されます → <a href="/next/chosashi/">次の資格：土地家屋調査士</a></p>
      )}
      {pr && weak && (
        <div className="mt-4 pt-3 border-t border-line text-sm space-y-1.5" data-hit="kekka:kouza">
          <p><span className="inline-block text-[.7rem] px-2 py-0.5 mr-2 rounded-full border border-line text-ink-soft">PR（広告）</span>正答率が低かった分野：<b>{weak.name}</b>（{weak.got}/{weak.of}）</p>
          {book ? (
            <p>この分野を扱う本：<a href={`https://www.amazon.co.jp/dp/${book.asin}/?tag=${TAG}`} target="_blank" rel="sponsored noopener">{book.title}</a>（Amazon）</p>
          ) : (
            <p>講座で学ぶなら：<span dangerouslySetInnerHTML={{ __html: A8 }} /></p>
          )}
        </div>
      )}
    </div>
  );
}
