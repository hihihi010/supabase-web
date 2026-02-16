"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type SavedSearch = {
  id: string;
  title: string;
  model: string;
  min_price: number | null;
  max_price: number | null;
  region: string | null;
  created_at: string;
};

type Noti = {
  id: string;
  created_at: string;
  listings?: {
    id: string;
    title: string;
    price: number | null;
    status: string | null;
    created_at: string;
  } | null;
};

export default function Home() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");

  // 폼
  const [title, setTitle] = useState("아이폰 알림");
  const [model, setModel] = useState("아이폰 13");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [region, setRegion] = useState("용인");

  // 목록
  const [list, setList] = useState<SavedSearch[]>([]);
  const [notis, setNotis] = useState<Noti[]>([]);
  const [msg, setMsg] = useState<string>("");

  // 로그인 상태 갱신
  useEffect(() => {
    const run = async () => {
      const { data } = await supabase.auth.getUser();
      setUserId(data.user?.id ?? null);
      if (data.user?.email) setEmail(data.user.email);
    };
    run();

    const { data: sub } = supabase.auth.onAuthStateChange(() => run());
    return () => sub.subscription.unsubscribe();
  }, []);

  // 조건 목록 불러오기
  const loadMySearches = async () => {
    setMsg("");
    const { data, error } = await supabase
      .from("saved_searches")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return setMsg("❌ 목록 불러오기 실패: " + error.message);
    setList((data as SavedSearch[]) ?? []);
  };

  useEffect(() => {
    if (userId) loadMySearches();
    else {
      setList([]);
      setNotis([]);
    }
  }, [userId]);

  // 매직링크
  const sendMagicLink = async () => {
    setMsg("");
    const e = email.trim();
    if (!e) return setMsg("이메일 입력해줘");

    const { error } = await supabase.auth.signInWithOtp({
      email: e,
      options: { emailRedirectTo: "http://localhost:3000" },
    });

    if (error) setMsg("❌ 메일 발송 실패: " + error.message);
    else setMsg("✅ 메일 발송됨! 메일함에서 링크 클릭해봐");
  };

  // 로그아웃
  const logout = async () => {
    await supabase.auth.signOut();
    setMsg("로그아웃됨");
  };

  // 조건 저장
  const saveSearch = async () => {
    setMsg("");
    if (!userId) return setMsg("❌ 로그인 먼저 해줘");

    const payload = {
      user_id: userId,
      title: title.trim(),
      model: model.trim(),
      min_price: minPrice ? Number(minPrice) : null,
      max_price: maxPrice ? Number(maxPrice) : null,
      region: region.trim() || null,
    };

    const { error } = await supabase.from("saved_searches").insert(payload);
    if (error) return setMsg("❌ 저장 실패: " + error.message);

    setMsg("✅ 저장 완료");
    await loadMySearches();
  };

  // 매칭 실행
  const runMatching = async () => {
    const res = await fetch("/api/match", { method: "POST" });
    const json = await res.json().catch(() => null);
    if (!res.ok) return alert(json?.error ?? "매칭 실패");
    alert("매칭 실행됨");
  };

  // 알림 불러오기
  const loadNotifications = async () => {
    if (!userId) return alert("로그인 먼저");
    const res = await fetch(`/api/notifications?user_id=${userId}`);
    const json = await res.json();
    if (!json.ok) return alert(json.error);
    setNotis(json.data || []);
    alert("알림 불러옴");
  };

  return (
    <main style={{ padding: 40, maxWidth: 900 }}>
      <h1 style={{ fontSize: 48, fontWeight: 800 }}>2단계: 알림 조건 저장 (MVP)</h1>

      <p style={{ marginTop: 10 }}>
        현재 상태:{" "}
        {userId ? <span>✅ 로그인됨 (user id: {userId})</span> : <span>❌ 로그아웃 상태</span>}
      </p>

      <section style={{ marginTop: 30, padding: 20, border: "1px solid #ddd", borderRadius: 10 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700 }}>로그인</h2>
        <input
          style={{ width: "100%", padding: 12, fontSize: 16, marginTop: 10 }}
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button type="button" onClick={sendMagicLink} style={{ padding: "10px 16px" }}>
            매직링크 보내기
          </button>
          <button type="button" onClick={logout} style={{ padding: "10px 16px" }}>
            로그아웃
          </button>
        </div>
      </section>

      <section style={{ marginTop: 30, padding: 20, border: "1px solid #ddd", borderRadius: 10 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700 }}>알림 조건 만들기</h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="알림 제목" style={{ padding: 10 }} />
          <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="모델" style={{ padding: 10 }} />
          <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="최소가격(선택)" style={{ padding: 10 }} />
          <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="최대가격(선택)" style={{ padding: 10 }} />
          <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="지역(선택)" style={{ padding: 10, gridColumn: "1 / -1" }} />
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button type="button" onClick={saveSearch} style={{ padding: "10px 16px" }}>
            조건 저장
          </button>
          <button type="button" onClick={loadMySearches} style={{ padding: "10px 16px" }}>
            목록 새로고침
          </button>
        </div>

        <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
          <button type="button" onClick={runMatching} style={{ padding: "10px 16px" }}>
            매칭 실행
          </button>
          <button type="button" onClick={loadNotifications} style={{ padding: "10px 16px" }}>
            알림 불러오기
          </button>
        </div>
      </section>

      <section style={{ marginTop: 30 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700 }}>내 알림</h2>

        {notis.length === 0 ? (
          <p style={{ marginTop: 10 }}>아직 알림이 없어.</p>
        ) : (
          <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
            {notis.map((n) => (
              <div key={n.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700 }}>{n.listings?.title ?? "(제목 없음)"}</div>
                <div style={{ color: "#444", marginTop: 6 }}>
                  가격: {n.listings?.price ?? "-"} / 상태: {n.listings?.status ?? "-"}
                </div>
                <div style={{ color: "#888", marginTop: 6, fontSize: 12 }}>
                  {new Date(n.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: 30 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700 }}>내 조건 목록</h2>
        {list.length === 0 ? (
          <p style={{ marginTop: 10 }}>아직 저장된 조건이 없어.</p>
        ) : (
          <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
            {list.map((x) => (
              <div key={x.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700 }}>{x.title}</div>
                <div style={{ color: "#444", marginTop: 6 }}>
                  모델: {x.model} / 가격: {x.min_price ?? "-"} ~ {x.max_price ?? "-"} / 지역: {x.region ?? "-"}
                </div>
                <div style={{ color: "#888", marginTop: 6, fontSize: 12 }}>
                  {new Date(x.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <p style={{ marginTop: 18 }}>{msg}</p>
    </main>
  );
}
