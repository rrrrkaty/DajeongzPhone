/* React/data adapters for dudwo5/Mymy UI templates: kt/ktn/KHD/bub,
 * igHome/igProfile/igDM/igSheet, xHome. See NOTICE.txt for permission.
 * Author content, DOM globals, timers and media dependencies are excluded. */
import { Fragment, useEffect, useRef, useState } from "react";
import { isZh } from "../../lang";
import {
  ArrowLeft,
  Search,
  Plus,
  Settings,
  Users,
  MessageCircle,
  MoreHorizontal,
  Heart,
  Home,
  Grid,
  Send,
  Bookmark,
  Repeat2,
  BarChart2,
  Share,
  User,
  Bell,
  X,
  Menu,
  Compass,
} from "lucide-react";
import type { SkinProps } from "../../AppSkins";
import { Avatar, Media } from "../../skins/shared";
import { useSkinState } from "../../skinState";
import { makeItem, type Item } from "../../schema";
import "./ui.css";
import "./adapter.css";
function grouped(items: Item[]) {
  return [...new Set(items.map((i) => i.title))].map((title) => ({
    title,
    items: items.filter((i) => i.title === title),
  }));
}
export function messageRun(items: Item[], index: number) {
  const m = items[index],
    previous = items[index - 1],
    next = items[index + 1];
  return {
    first:
      !previous ||
      previous.outgoing !== m.outgoing ||
      previous.sender !== m.sender,
    last: !next || next.outgoing !== m.outgoing || next.sender !== m.sender,
  };
}
const read = (p: SkinProps, i: Item) =>
  p.creator || i.password ? p.onItem(i) : p.onRead(i.id);
function Blank() {
  return <p className="mymy-empty">暂无内容</p>;
}
function Back({ onClick }: { onClick: () => void }) {
  return (
    <button aria-label="返回" onClick={onClick}>
      <ArrowLeft size={22} />
    </button>
  );
}
export function MymyKakao(p: SkinProps) {
  const [tab, setTab] = useSkinState<string>(p, "mymyTab", "聊天"),
    [sent, setSent] = useSkinState<string[]>(p, "mymyKktSent", []),
    [draft, setDraft] = useState(""),
    [query, setQuery] = useState(""),
    [menu, setMenu] = useState(false),
    [showProfile, setShowProfile] = useSkinState<boolean>(
      p,
      "mymyKktShowProfile",
      true,
    ),
    [translated, setTranslated] = useState<string[]>([]);
  const list = grouped(p.items),
    messages = [
      ...p.items.filter((i) => i.title === p.thread),
      ...sent.flatMap((raw, index) => {
        try {
          const entry: unknown = JSON.parse(raw);
          if (
            !Array.isArray(entry) ||
            entry.length !== 3 ||
            !entry.every((v) => typeof v === "string") ||
            entry[0] !== p.thread
          )
            return [];
          return [
            makeItem({
              id: "local-kkt-" + index,
              title: entry[0],
              body: entry[1],
              time: entry[2],
              sender: p.owner || "机主",
              outgoing: true,
              meta: { local: "true" },
            }),
          ];
        } catch {
          return [];
        }
      }),
    ],
    scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = scroll.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [p.thread, messages.length]);
  return (
    <div className="mymy-ui mymy-kakao" data-mymy="kakao">
      {p.thread ? (
        <>
          <header className="kzth">
            <Back onClick={() => p.onThread("")} />
            <span className="kzname">{p.thread}</span>
            <span className="kzpill">
              <button aria-label="聊天菜单" onClick={() => setMenu(!menu)}>
                <Menu size={21} />
              </button>
            </span>
          </header>
          <div className="msgs kk" ref={scroll}>
            {messages.map((m, i) => {
              const run = messageRun(messages, i);
              const day = m.time.slice(0, 10);
              const showDay = i === 0 || messages[i - 1].time.slice(0, 10) !== day;
              const dateLabel = (() => {
                const d = new Date(day + "T00:00:00");
                return Number.isNaN(d.getTime())
                  ? day
                  : isZh
                    ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${"日一二三四五六"[d.getDay()]}`
                    : `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${"일월화수목금토"[d.getDay()]}요일`;
              })();
              return (
                <Fragment key={m.id}>
                {showDay && <div className="kzday">{dateLabel}</div>}
                <div
                  key={m.id}
                  className={
                    "kzm " +
                    (m.outgoing ? "kzmy" : "kzot") +
                    (run.first ? " first" : "")
                  }
                >
                  {!m.outgoing && run.first && showProfile && (
                    <>
                      <div className="kzmav">
                        <Avatar name={m.sender} src={m.avatar} />
                      </div>
                      <div className="kzmn">{m.sender}</div>
                    </>
                  )}
                  {m.outgoing && run.last && (
                    <span className="kzt">
                      {m.meta.unread || ""}
                      <br />
                      {m.time.slice(-5)}
                    </span>
                  )}
                  <button
                    className={"kzbub" + (m.media ? " kzimg" : "")}
                    onClick={() => {
                      if (m.meta.translation)
                        setTranslated((ids) =>
                          ids.includes(m.id)
                            ? ids.filter((id) => id !== m.id)
                            : [...ids, m.id],
                        );
                      if (m.meta.local !== "true") read(p, m);
                    }}
                  >
                    {m.kind === "audio" && m.media ? (
                      <span className="kzvoice">
                        <audio
                          controls
                          preload="none"
                          src={m.media}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <small>{m.meta.translation || m.body}</small>
                      </span>
                    ) : m.media ? (
                      <Media item={m} />
                    ) : translated.includes(m.id) && m.meta.translation ? (
                      m.meta.translation
                    ) : (
                      m.body
                    )}
                  </button>
                  {!m.outgoing && run.last && (
                    <span className="kzt">{m.time.slice(-5)}</span>
                  )}
                </div>
                </Fragment>
              );
            })}
            {!messages.length && <Blank />}
          </div>
          <form
            className="kzinp"
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.trim()) {
                setSent([
                  ...sent,
                  JSON.stringify([
                    p.thread,
                    draft.trim(),
                    p.virtualTime || "09:41",
                  ]),
                ]);
                setDraft("");
              }
            }}
          >
            {p.creator && (
              <button
                type="button"
                aria-label="添加聊天内容"
                onClick={() => p.onAdd()}
              >
                <Plus size={21} />
              </button>
            )}
            <input
              aria-label="KKT消息"
              placeholder="输入消息"
              value={draft}
              maxLength={2000}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              className={draft.trim() ? "go" : ""}
              aria-label="发送KKT消息"
              disabled={!draft.trim()}
            >
              ↑
            </button>
          </form>
          {menu && (
            <div className="mymy-local-menu">
              <strong>{p.thread}</strong>
              <p>
                群成员：{[...new Set(messages.map((m) => m.sender))].join("、")}
              </p>
              <button onClick={() => setShowProfile(!showProfile)}>
                {showProfile ? "隐藏头像和备注名" : "显示头像和备注名"}
              </button>
              <button onClick={() => setMenu(false)}>完成</button>
            </div>
          )}
        </>
      ) : (
        <div className="kzkk">
          <div className="kzhd">
            <header className="kzkh">
              <b className="kzti">
                {tab === "好友" ? p.owner || "친구" : "채팅"}
              </b>
              <span className="kzic">
                <button
                  aria-label="搜索聊天"
                  onClick={() => setQuery(query ? "" : " ")}
                >
                  <Search size={21} />
                </button>
                {p.creator && (
                  <button aria-label="新增内容" onClick={p.onAdd}>
                    <Plus />
                  </button>
                )}
                <button aria-label="KKT设置" onClick={() => setMenu(!menu)}>
                  <Settings size={21} />
                </button>
              </span>
            </header>
            <div className="kzkc2">
              {["好友", "聊天"].map((t) => (
                <button
                  key={t}
                  className={
                    "kzkpl " +
                    (t === tab || (t === "추천" && tab === "推荐")
                      ? "on"
                      : "")
                  }
                  onClick={() => setTab(t)}
                >
                  {t === "好友" ? "친구" : "채팅"}
                </button>
              ))}
            </div>
            {query !== "" && (
              <input
                className="mymy-search"
                aria-label="搜索KKT"
                value={query.trimStart()}
                onChange={(e) => setQuery(e.target.value || " ")}
                placeholder="搜索"
              />
            )}
          </div>
          <div className="kzkb">
            <div className="kzksec">
              {tab === "好友" ? "친구" : "채팅"} {list.length}
            </div>
            {list
              .filter((g) => g.title.includes(query.trim()))
              .map((g) => {
                const last = g.items.at(-1)!;
                return (
                  <button
                    className="kzkr kzkcr"
                    key={g.title}
                    onClick={() => p.onThread(g.title)}
                  >
                    <Avatar name={last.sender || g.title} src={last.avatar} />
                    <span className="kzkn">
                      <b>{g.title}</b>
                      <small>{tab === "好友" ? last.sender : last.kind === "audio" ? "음성메시지" : last.body}</small>
                    </span>
                    <span className="kzkmt">
                      {last.time.slice(-5)}
                      {last.meta.unread && (
                        <i className="kzkbd">{last.meta.unread}</i>
                      )}
                    </span>
                  </button>
                );
              })}
            {!list.length && <Blank />}
          </div>
          <nav className="kzknv">
            {[Users, MessageCircle, Compass, Grid, MoreHorizontal].map(
              (Icon, i) => (
                <button
                  key={i}
                  aria-label={["好友", "聊天", "发现", "更多功能", "设置"][i]}
                  className={(tab === "好友" ? 0 : 1) === i ? "on" : ""}
                  onClick={() =>
                    i < 2 ? setTab(["好友", "聊天"][i]) : setMenu(true)
                  }
                >
                  <Icon />
                </button>
              ),
            )}
          </nav>
          {menu && (
            <div className="mymy-local-menu">
              <strong>KakaoTalk</strong>
              <p>作品内聊天</p>
              <button onClick={() => setMenu(false)}>完成</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export function MymyInstagram(p: SkinProps) {
  const [tab, setTab] = useSkinState<string>(p, "mymyTab", "主页"),
    [liked, setLiked] = useSkinState<string[]>(p, "mymyLiked", []),
    [saved, setSaved] = useSkinState<string[]>(p, "mymySaved", []),
    [replies, setReplies] = useSkinState<string[]>(p, "mymyReplies", []),
    [seen, setSeen] = useSkinState<string[]>(p, "mymySeen", []),
    [dmSeen, setDmSeen] = useSkinState<string[]>(p, "mymyDmSeen", []);
  const [sheet, setSheet] = useState<Item | null>(null),
    [selected, setSelected] = useState<Item | null>(null),
    [story, setStory] = useState(0),
    [draft, setDraft] = useState(""),
    [pop, setPop] = useState("");
  const posts = p.items.filter(
      (i) =>
        i.folder !== "私信" && i.folder !== "comments" && i.meta.story !== "true",
    ),
    extraComments = (target: string) =>
      p.items
        .filter((i) => i.folder === "comments" && i.meta.target === target)
        .map((i) => i.body),
    stories = p.items.filter((i) => i.meta.story === "true"),
    dms = p.items.filter((i) => i.folder === "私信"),
    active = stories[story - 1];
  const toggle = (id: string, values: string[], set: (v: string[]) => void) =>
    set(values.includes(id) ? values.filter((v) => v !== id) : [...values, id]);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(
      () => setStory((n) => (n < stories.length ? n + 1 : 0)),
      5000,
    );
    return () => clearTimeout(t);
  }, [active, stories.length]);
  const openStory = (i: number) => {
    const m = stories[i];
    setSeen([...new Set([...seen, m.id])]);
    read(p, m);
    setStory(i + 1);
  };
  const openPost = (i: Item) => {
    if (p.creator || i.password) p.onItem(i);
    else {
      read(p, i);
      setSelected(i);
    }
  };
  const post = (i: Item) => (
    <article className="igp" key={i.id}>
      <header className="igph">
        <Avatar name={i.sender} src={i.avatar} />
        <div className="igpn">
          <button onClick={() => setTab("个人主页")}>
            <b>{i.sender}</b>
          </button>
          <small>{i.meta.location || i.time}</small>
        </div>
        <button aria-label="帖子详情" onClick={() => openPost(i)}>
          <MoreHorizontal />
        </button>
      </header>
      <div
        className="carw"
        onDoubleClick={() => {
          if (!liked.includes(i.id)) setLiked([...liked, i.id]);
          setPop(i.id);
        }}
      >
        <Media item={i} />
        {pop === i.id && (
          <Heart
            className="mymy-heart-pop"
            fill="white"
            onAnimationEnd={() => setPop("")}
          />
        )}
      </div>
      <div className="iga">
        <button
          aria-label={"点赞" + i.title}
          aria-pressed={liked.includes(i.id)}
          onClick={() => toggle(i.id, liked, setLiked)}
        >
          <Heart
            fill={liked.includes(i.id) ? "#ff3040" : "none"}
            color={liked.includes(i.id) ? "#ff3040" : "currentColor"}
          />
        </button>
        <button
          aria-label={"评论" + i.title}
          onClick={() => {
            read(p, i);
            setSheet(i);
          }}
        >
          <MessageCircle />
        </button>
        <button aria-label="分享帖子" onClick={() => setTab("私信")}>
          <Send />
        </button>
        <button
          className="mymy-save"
          aria-label={"收藏" + i.title}
          aria-pressed={saved.includes(i.id)}
          onClick={() => toggle(i.id, saved, setSaved)}
        >
          <Bookmark fill={saved.includes(i.id) ? "currentColor" : "none"} />
        </button>
      </div>
      <p className="lk2">좋아요 {i.likes + (liked.includes(i.id) ? 1 : 0)}개</p>
      <button
        className="igc"
        onClick={() => {
          openPost(i);
        }}
      >
        <b>{i.sender}</b> {i.body}
      </button>
      <button className="cmall" onClick={() => setSheet(i)}>
        댓글 보기{" "}
        {i.comments.length +
          extraComments(i.id).length +
          replies.filter((r) => r.startsWith(i.id + "\t")).length}
      </button>
      <p className="igt">{i.time}</p>
    </article>
  );
  return (
    <div className="mymy-ui mymy-instagram" data-mymy="instagram">
      <div className="ig">
        <header className="igh">
          <button
            aria-label={selected ? "返回Instagram动态" : "关闭当前App"}
            onClick={() => (selected ? setSelected(null) : p.onBack())}
          >
            <ArrowLeft />
          </button>
          <span className="igl2">
            {selected ? "帖子" : tab === "主页" ? "Instagram" : tab}
          </span>
          <button aria-label="打开私信" onClick={() => setTab("私信")}>
            <Send />
          </button>
        </header>
        <div className="igb">
          {selected && post(selected)}
          {!selected && tab === "主页" && (
            <>
              <div className="sts">
                {stories.map((s, n) => (
                  <button
                    className="st"
                    key={s.id}
                    onClick={() => openStory(n)}
                  >
                    <span
                      className={"sr on " + (seen.includes(s.id) ? "seen" : "")}
                    >
                      <Avatar name={s.sender} src={s.avatar} />
                    </span>
                    <small>{s.sender}</small>
                  </button>
                ))}
              </div>
              {posts.map(post)}
              {!posts.length && <Blank />}
            </>
          )}
          {!selected && tab === "个人主页" && (
            <>
              <div className="pf">
                <Avatar name={p.owner || "机主"} src={posts.find((i) => i.sender === p.owner)?.avatar} />
                <div className="ps">
                  <div>
                    <b>{posts.filter((i) => i.sender === p.owner).length}</b>
                    <small>帖子</small>
                  </div>
                  <div>
                    <b>—</b>
                    <small>粉丝</small>
                  </div>
                  <div>
                    <b>—</b>
                    <small>关注</small>
                  </div>
                </div>
              </div>
              <p className="pn">{p.owner}</p>
              <div className="ptab">
                <div className="on">
                  <Grid />
                </div>
              </div>
              <div className="pg2">
                {posts
                  .filter((i) => i.sender === p.owner)
                  .map((i) => (
                  <button key={i.id} onClick={() => openPost(i)}>
                    <Media item={i} />
                    </button>
                  ))}
              </div>
            </>
          )}
          {!selected && tab === "私信" && (
            <>
              {dms.map((i) => (
                <button
                  className="kzkr"
                  key={i.id}
                  onClick={() => {
                    setDmSeen([...new Set([...dmSeen, i.id])]);
                    openPost(i);
                  }}
                >
                  <Avatar name={i.sender} src={i.avatar} />
                  <span className="kzkn">
                    <b>{i.title}</b>
                    <small>{i.body}</small>
                  </span>
                  {i.meta.unread && !dmSeen.includes(i.id) && (
                    <i className="kzkbd">{i.meta.unread}</i>
                  )}
                </button>
              ))}
              {!dms.length && <Blank />}
            </>
          )}
          {!selected && tab === "搜索" && (
            <>
              <input
                className="mymy-search"
                aria-label="搜索Instagram"
                placeholder="搜索"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              {posts
                .filter((i) => (i.title + i.body + i.sender).includes(draft))
                .map(post)}
            </>
          )}
        </div>
        <nav className="mymy-ig-nav">
          {[Home, Search, Send, User].map((Icon, n) => (
            <button
              key={n}
              aria-label={["主页", "搜索", "私信", "个人主页"][n]}
              aria-pressed={
                !selected && tab === ["主页", "搜索", "私信", "个人主页"][n]
              }
              onClick={() => {
                setSelected(null);
                setTab(["主页", "搜索", "私信", "个人主页"][n]);
              }}
            >
              <Icon />
            </button>
          ))}
        </nav>
      </div>
      {sheet && (
        <div className="kzcs">
          <button
            className="kzbk"
            aria-label="关闭评论"
            onClick={() => setSheet(null)}
          />
          <section className="kzsh" role="dialog" aria-label="Instagram评论">
            <div className="mymy-sheet-handle" />
            <header>
              <b>评论</b>
              <button aria-label="关闭评论面板" onClick={() => setSheet(null)}>
                <X />
              </button>
            </header>
            <div className="mymy-comments">
              {[
                ...sheet.comments,
                ...extraComments(sheet.id),
                ...replies
                  .filter((r) => r.startsWith(sheet.id + "\t"))
                  .map((r) => r.split("\t").slice(1).join("\t")),
              ].map((c, n) => (
                <p key={n}>
                  <Avatar name={c.split(":")[0]} />
                  {c}
                </p>
              ))}
            </div>
            <form
              className="cmb2"
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) {
                  setReplies([...replies, sheet.id + "\t" + draft.trim()]);
                  setDraft("");
                }
              }}
            >
              <input
                aria-label="添加评论"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="添加评论"
                maxLength={500}
              />
              <button>发布</button>
            </form>
          </section>
        </div>
      )}
      {active && (
        <div
          className="mymy-story"
          onPointerDown={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const next =
              e.clientX - box.left < box.width * 0.3 ? story - 1 : story + 1;
            setStory(next > stories.length ? 0 : Math.max(0, next));
          }}
        >
          <div className="mymy-story-bars">
            {stories.map((s, n) => (
              <i key={s.id} className={n < story ? "seen" : ""} />
            ))}
          </div>
          <header>
            <Avatar name={active.sender} src={active.avatar} />
            <b>{active.sender}</b>
            <button
              aria-label="关闭快拍"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setStory(0)}
            >
              <X />
            </button>
          </header>
          <Media item={active} />
          <p>{active.body}</p>
        </div>
      )}
    </div>
  );
}
export function MymyX(p: SkinProps) {
  const [dark, setDark] = useSkinState<boolean>(p, "x-dark", true);
  const [tab, setTab] = useSkinState<string>(p, "mymyTab", "推荐"),
    [likes, setLikes] = useSkinState<string[]>(p, "mymyXLikes", []),
    [reposts, setReposts] = useSkinState<string[]>(p, "mymyXReposts", []),
    [marks, setMarks] = useSkinState<string[]>(p, "mymyXMarks", []),
    [mine, setMine] = useSkinState<string[]>(p, "mymyXMine", []),
    [history, setHistory] = useSkinState<string[]>(p, "mymyXHistory", []),
    [query, setQuery] = useState(""),
    [menuFor, setMenuFor] = useState(""),
    [quoteFor, setQuoteFor] = useState<Item | null>(null),
    [draft, setDraft] = useState(""),
    [composing, setComposing] = useState(false);
  const isLiked = (id: string) =>
    typeof p.ui?.["liked-" + id] === "boolean"
      ? Boolean(p.ui["liked-" + id])
      : likes.includes(id);
  const isSaved = (id: string) =>
    typeof p.ui?.["saved-" + id] === "boolean"
      ? Boolean(p.ui["saved-" + id])
      : marks.includes(id);
  const toggle = (id: string, v: string[], set: (x: string[]) => void) =>
    set(v.includes(id) ? v.filter((x) => x !== id) : [...v, id]);
  const section = (i: Item) => i.meta.section || "feed";
  const myPosts: Item[] = mine.flatMap((raw, n) => {
    try {
      const e: unknown = JSON.parse(raw);
      if (!Array.isArray(e) || e.length !== 3) return [];
      return [
        makeItem({
          id: "local-x-" + n,
          title: "내 게시물",
          body: String(e[0]),
          sender: p.owner || "IAN",
          time: String(e[2]),
          meta: {
            handle: "ian_official",
            quote: String(e[1]),
            local: "true",
          },
        }),
      ];
    } catch {
      return [];
    }
  });
  const feed = [...myPosts, ...p.items.filter((i) => section(i) === "feed")];
  const shown =
    tab === "通知"
      ? p.items.filter((i) => section(i) === "notification")
      : tab === "私信"
        ? p.items.filter((i) => section(i) === "dm")
        : tab === "搜索"
          ? feed.filter((i) =>
              (i.title + i.body + i.sender + (i.meta.handle || "") + i.comments.join(" "))
                .toLowerCase()
                .includes(query.trim().toLowerCase()),
            )
          : feed;
  const trends = [
    ...new Set(
      p.items
        .filter((i) => section(i) === "trend")
        .map((i) => i.body),
    ),
  ];
  const postMine = () => {
    if (!draft.trim()) return;
    setMine([
      JSON.stringify([
        draft.trim(),
        quoteFor ? quoteFor.sender + ": " + quoteFor.body : "",
        p.virtualTime || "23:18",
      ]),
      ...mine,
    ]);
    setDraft("");
    setQuoteFor(null);
    setComposing(false);
    setTab("推荐");
  };
  return (
    <div
      className={"mymy-ui mymy-x " + (dark ? "x-reference-dark" : "")}
      data-mymy="twitter"
    >
      <div className="kzxw">
        <header className="kzxh">
          <button aria-label="关闭当前App" onClick={p.onBack}>
            <ArrowLeft />
          </button>
          <div className="kzxlg">𝕏</div>
          <button aria-label="切换X外观" onClick={() => setDark(!dark)}>
            <User />
          </button>
        </header>
        <div className="kzxtb">
          {["추천", "팔로잉"].map((t) => (
            <button
              className={t === tab || (t === "추천" && tab === "推荐") ? "on" : ""}
              key={t}
              onClick={() => setTab(t === "추천" ? "推荐" : t)}
            >
              {t}
            </button>
          ))}
          <button aria-label="发帖" onClick={() => setComposing(!composing)}>
            +
          </button>
        </div>
        {(composing || quoteFor) && (
          <div className="x-compose">
            {quoteFor && (
              <small>
                인용: {quoteFor.sender} · {quoteFor.body}
              </small>
            )}
            <textarea
              aria-label="写帖子"
              value={draft}
              maxLength={280}
              placeholder="무슨 일이 일어나고 있나요?"
              onChange={(e) => setDraft(e.target.value)}
            />
            <button onClick={postMine} disabled={!draft.trim()}>
              게시하기
            </button>
          </div>
        )}
        {tab === "搜索" && (
          <>
            <input
              className="mymy-search"
              aria-label="搜索X"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim())
                  setHistory([
                    query.trim(),
                    ...history.filter((h) => h !== query.trim()),
                  ].slice(0, 8));
              }}
              placeholder="검색"
            />
            {!query && (
              <div className="x-trends">
                <b>실시간 트렌드</b>
                {trends.map((t) => (
                  <button key={t} onClick={() => setQuery(t)}>
                    {t}
                  </button>
                ))}
                {history.length > 0 && <b>최근 검색</b>}
                {history.map((h) => (
                  <button key={h} onClick={() => setQuery(h)}>
                    {h}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <div className="kzxfd">
          {shown.map((i) => (
            <article className="kzxt" key={i.id}>
              <Avatar name={i.sender} src={i.avatar} />
              <div className="kzxb">
                <div className="kzxn">
                  <b>{i.sender}</b>
                  <small>
                    @{i.meta.handle || "user"} · {i.time.slice(-5)}
                  </small>
                  <em>
                    <MoreHorizontal size={18} />
                  </em>
                </div>
                <button
                  className="kzxx"
                  onClick={() => {
                    if (i.meta.local !== "true") read(p, i);
                    p.onItem(i);
                  }}
                >
                  {i.body}
                </button>
                {i.meta.quote && (
                  <div className="x-quote-card">{i.meta.quote}</div>
                )}
                {i.media && (
                  <button
                    className="kzxv"
                    aria-label="打开媒体"
                    onClick={() => p.onItem(i)}
                  >
                    <Media item={i} />
                  </button>
                )}
                <div className="kzxac">
                  <button aria-label={"评论" + i.title} onClick={() => p.onItem(i)}>
                    <MessageCircle />
                    {i.comments.length}
                  </button>
                  <button
                    aria-label={"转发" + i.title}
                    aria-pressed={reposts.includes(i.id)}
                    onClick={() => setMenuFor(menuFor === i.id ? "" : i.id)}
                  >
                    <Repeat2 />
                    {(() => {
                      const raw = String(i.meta.reposts || "0");
                      const n = parseFloat(raw.replace(/,/g, ""));
                      const base = Number.isNaN(n)
                        ? 0
                        : n * (raw.endsWith("M") ? 1e6 : raw.endsWith("K") ? 1e3 : 1);
                      const total = base + (reposts.includes(i.id) ? 1 : 0);
                      return total >= 1000
                        ? `${(total / 1000).toFixed(total >= 10000 ? 0 : 1)}K`
                        : total;
                    })()}
                  </button>
                  <button
                    aria-label={"点赞" + i.title}
                    aria-pressed={isLiked(i.id)}
                    onClick={() => {
                      toggle(i.id, likes, setLikes);
                      p.onUi?.("liked-" + i.id, !isLiked(i.id));
                    }}
                  >
                    <Heart fill={isLiked(i.id) ? "#f91880" : "none"} />
                    {i.likes + (isLiked(i.id) ? 1 : 0)}
                  </button>
                  <span>
                    <BarChart2 />
                    {i.meta.views || "—"}
                  </span>
                  <button
                    aria-label={"收藏" + i.title}
                    aria-pressed={isSaved(i.id)}
                    onClick={() => {
                      toggle(i.id, marks, setMarks);
                      p.onUi?.("saved-" + i.id, !isSaved(i.id));
                    }}
                  >
                    <Bookmark />
                  </button>
                  <button aria-label="分享" onClick={() => p.onItem(i)}>
                    <Share />
                  </button>
                </div>
                {menuFor === i.id && (
                  <div className="x-repost-menu">
                    <button
                      onClick={() => {
                        toggle(i.id, reposts, setReposts);
                        setMenuFor("");
                      }}
                    >
                      리포스트
                    </button>
                    <button
                      onClick={() => {
                        setQuoteFor(i);
                        setMenuFor("");
                      }}
                    >
                      인용하기
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
          {!shown.length && <Blank />}
        </div>
        <nav className="kzxnav">
          {[Home, Search, Bell, MessageCircle].map((Icon, n) => (
            <button
              key={n}
              aria-label={["时间线", "搜索", "通知", "私信"][n]}
              onClick={() =>
                setTab(["推荐", "搜索", "通知", "私信"][n])
              }
            >
              <Icon />
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
