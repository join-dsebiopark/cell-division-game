import { useEffect, useState } from "react";
import "./styles/app.css";
import WorldMapPage from "./pages/WorldMapPage";
import GlossaryPage from "./pages/GlossaryPage";
import GamePage from "./pages/GamePage";
import GuidePage from "./components/game/GuidePage";
import {
  loadProgressState,
  markLevelCompleted,
  markLevelOpened,
  resetProgressState,
  saveProgressState,
} from "./utils/progressStorage";

export default function App() {
  const [language, setLanguage] = useState("en");
  const [screen, setScreen] = useState("world-map");
  const [selectedWorld, setSelectedWorld] = useState("world1");
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [guideSelectedWorld, setGuideSelectedWorld] = useState("world1");
  const [guideBackScreen, setGuideBackScreen] = useState("world-map");
  const [progressState, setProgressState] = useState(() => loadProgressState());

  useEffect(() => {
    saveProgressState(progressState);
  }, [progressState]);

  const handleOpenLevel = (worldId, levelId) => {
    setSelectedWorld(worldId);
    setSelectedLevel(levelId);
    setScreen("game");
    setProgressState((prev) => markLevelOpened(prev, { worldId, levelId }));
  };

  const handleCompleteLevel = ({ worldId, levelId, perfect = false }) => {
    setProgressState((prev) => markLevelCompleted(prev, { worldId, levelId, perfect }));
  };

  if (screen === "glossary") {
    return (
      <GlossaryPage
        language={language}
        onLanguageChange={setLanguage}
        onBack={() => setScreen("world-map")}
      />
    );
  }

  if (screen === "guide") {
    return (
      <GuidePage
        language={language}
        onLanguageChange={setLanguage}
        initialWorld={guideSelectedWorld}
        onBack={() => setScreen(guideBackScreen)}
      />
    );
  }

  if (screen === "game") {
    return (
      <GamePage
        key={`${selectedWorld}-${selectedLevel}`}
        language={language}
        onLanguageChange={setLanguage}
        worldId={selectedWorld}
        levelId={selectedLevel}
        onBack={() => setScreen("world-map")}
        onOpenLevel={handleOpenLevel}
        onCompleteLevel={handleCompleteLevel}
        onOpenGuide={(targetWorldId) => {
          setGuideBackScreen("game");
          setGuideSelectedWorld(targetWorldId || selectedWorld || "world1");
          setScreen("guide");
        }}
      />
    );
  }

  return (
    <WorldMapPage
      language={language}
      onLanguageChange={setLanguage}
      selectedWorldId={selectedWorld}
      selectedLevelId={selectedLevel}
      onSelectWorld={(worldId) => {
        setSelectedWorld(worldId);
      }}
      onOpenLevel={handleOpenLevel}
      onOpenGuide={() => {
        setGuideBackScreen("world-map");
        setGuideSelectedWorld(selectedWorld || "world1");
        setScreen("guide");
      }}
      onOpenGlossary={() => setScreen("glossary")}
      progressState={progressState}
      onResetProgress={() => {
        resetProgressState();
        setProgressState(loadProgressState());
      }}
    />
  );
}