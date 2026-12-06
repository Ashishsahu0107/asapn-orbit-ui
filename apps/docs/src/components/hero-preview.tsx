"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function HeroPreview() {
  const [email, setEmail] = useState("you@example.com");
  const [password, setPassword] = useState("asapn-design-system");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="preview-window" aria-label="ASAPN UI component preview">
      <div className="preview-topbar">
        <div className="window-dots"><i /><i /><i /></div>
        <span className="preview-file">components / sign-in.tsx</span>
        <span className="preview-live"><span /> Live preview</span>
      </div>
      <div className="preview-body">
        <div className="preview-code">
          <div className="code-line"><span className="line-no">1</span><span className="code-purple">import</span> {"{ Button, Input }"}</div>
          <div className="code-line"><span className="line-no">2</span><span className="code-purple">from</span> <span className="code-green">&quot;@asapn/react&quot;</span></div>
          <div className="code-line"><span className="line-no">3</span></div>
          <div className="code-line"><span className="line-no">4</span><span className="code-purple">export default function</span> <span className="code-blue">SignIn</span>()</div>
          <div className="code-line"><span className="line-no">5</span>{"  "}<span className="code-purple">return</span> (</div>
          <div className="code-line"><span className="line-no">6</span>{"    "}<span className="code-muted">&lt;Button</span> <span className="code-orange">variant</span>=<span className="code-green">&quot;primary&quot;</span><span className="code-muted">&gt;</span></div>
          <div className="code-line"><span className="line-no">7</span>{"      "}{submitted ? "Signed in" : "Sign in"}</div>
          <div className="code-line"><span className="line-no">8</span>{"    "}<span className="code-muted">&lt;/Button&gt;</span></div>
          <div className="code-line"><span className="line-no">9</span>{"  "})</div>
        </div>
        <div className="preview-divider" />
        <div className="preview-form-wrap">
          <form className="preview-form" onSubmit={handleSubmit}>
            <div className="preview-form-icon">A</div>
            <div className="preview-form-title">Welcome back</div>
            <div className="preview-form-subtitle">Sign in to your workspace</div>

            <label htmlFor="hero-preview-email">Email address</label>
            <div className="fake-input">
              <input
                id="hero-preview-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="you@example.com"
                aria-label="Email address"
              />
            </div>

            <label htmlFor="hero-preview-password">Password</label>
            <div className="fake-input password">
              <input
                id="hero-preview-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Enter password"
                aria-label="Password"
              />
              <button
                type="button"
                className="preview-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button
              type="button"
              className="fake-check"
              onClick={() => setRememberMe((prev) => !prev)}
              aria-pressed={rememberMe}
            >
              <span className={rememberMe ? "checked" : "unchecked"}>
                {rememberMe && <Check size={10} />}
              </span>
              Remember me
            </button>

            <button type="submit" className="fake-submit">
              <span>{submitted ? "Signed in" : "Sign in"}</span>
              <span>{submitted ? <Check size={11} /> : "→"}</span>
            </button>

            <div className="preview-form-foot">
              {submitted ? (
                <>
                  Signed in!{" "}
                  <button
                    type="button"
                    className="preview-reset-btn"
                    onClick={() => setSubmitted(false)}
                  >
                    Reset
                  </button>
                </>
              ) : (
                <>
                  Don&apos;t have an account? <b>Sign up</b>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
      <div className="preview-bottom">
        <span><span className="status-dot" /> {submitted ? "Interactive state updated" : "All components rendered"}</span>
        <span>ASAPN UI · Preview 01</span>
      </div>
    </div>
  );
}
