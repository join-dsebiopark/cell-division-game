export default function LanguageToggle({ language, onChange }) {
  return (
    <div className="button-group">
      <button
        onClick={() => onChange("zh")}
        disabled={language === "zh"}
      >
        中文
      </button>
      <button
        onClick={() => onChange("en")}
        disabled={language === "en"}
      >
        English
      </button>
    </div>
  );
}