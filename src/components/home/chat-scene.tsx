/** Two visitors of the chat room, side by side: what one writes, both see. The words are from a real run. */
export function ChatScene({ said }: { said: { who: "left" | "right"; text: string }[] }) {
  return (
    <figure className="home-terminal home-chat" aria-label="Two visitors in the chat room">
      {(["left", "right"] as const).map((side) => (
        <div key={side} className="home-chat-window" aria-hidden={side === "right" ? true : undefined}>
          <span className="home-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {said.map((m, i) => (
            <p key={m.text} className={m.who === side ? "is-mine" : undefined} style={{ "--i": i } as React.CSSProperties}>
              {m.text}
            </p>
          ))}
        </div>
      ))}
    </figure>
  );
}
