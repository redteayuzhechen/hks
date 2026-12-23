import { useState } from "react";
import { Button, Card, TextField, esimError, type Locale } from "@hks/ui";
import { DEMO_COPY } from "./i18n";

function answer(question: string, locale: Locale): string {
  const text = question.trim().toLowerCase();
  if (!text) {
    return locale === "zh" ? "先输入问题。" : "Enter a question first.";
  }
  if (text.includes("network") || text.includes("网络")) {
    const error = esimError("NETWORK", locale);
    return `${error.title}。${error.detail}${error.recovery}`;
  }
  if (text.includes("switch") || text.includes("切")) {
    return locale === "zh"
      ? "在控制台选一张非在用卡，点切换并确认。进度会按步骤推进，最近任务留在同一页。失败时可打开“下次操作失败”复现。"
      : "In Console, select a non-active profile, switch, and confirm. Progress advances step by step, and recent tasks stay on the same page. Turn on Fail the next operation to reproduce a failure.";
  }
  if (text.includes("download") || text.includes("下载") || text.includes("激活")) {
    return locale === "zh"
      ? "请输入 LPA 激活码。示例值是 LPA:1$smdp.example.com$HKS-DEMO-01。"
      : "Enter an LPA activation code. The sample value is LPA:1$smdp.example.com$HKS-DEMO-01.";
  }
  if (text.includes("profilelist") || text.includes("接入") || text.includes("integrat")) {
    return locale === "zh"
      ? "宿主读取码号后传给 ProfileList。组件不调用 SDK。"
      : "The host loads profiles and passes them to ProfileList. The component does not call the SDK.";
  }
  return locale === "zh"
    ? "可以问切卡、下载、NETWORK 错误码，或 ProfileList 怎么接入。"
    : "Ask about switch, download, the NETWORK error code, or how to integrate ProfileList.";
}

export function AssistantPanel({ locale }: { locale: Locale }) {
  const copy = DEMO_COPY[locale];
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");

  return (
    <Card className="assistant">
      <h2>{copy.assistant}</h2>
      <TextField
        label={copy.ask}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
      />
      <div className="demo-download">
        <Button onClick={() => setReply(answer(question, locale))}>{copy.send}</Button>
      </div>
      {reply ? <p className="assistant-reply">{reply}</p> : null}
    </Card>
  );
}
