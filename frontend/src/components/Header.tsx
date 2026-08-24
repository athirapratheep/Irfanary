import Typewriter from "./Typewriter";

export default function Header() {
  return (
    <header className="masthead">
      <span className="eyebrow">Vol. 1 — an unofficial dictionary</span>
      <h1>
        <em>Irf</em>anary
      </h1>
      <p>
        <Typewriter text="Every word here has been through Irfan. Look one up, or add your own if you know exactly what it should mean." />
      </p>
    </header>
  );
}