import { useEffect, useMemo, useRef, useState } from "react";
import cardBattleLevelConfig from "../data/cardBattleLevelConfig";
import imageMap from "../data/imageMap";
import BioParkClearPanel from "../components/shell/BioParkClearPanel";
import BioParkMascot from "../components/ui/BioParkMascot";
import {
  LanguageSegmentedToggle,
  OverlayBackdrop,
  QuestionCard,
  ToolButton,
} from "../components/game/BioParkRoundShared";
import { getBioParkTheme } from "../theme/bioParkThemes";
import {
  bioParkUiTokens,
  buildBioParkCardStyle,
  buildBioParkPageStyle,
} from "../theme/bioParkUiTokens";
import {
  buildCardBattleDeck,
  drawAssistedBattleCards,
  getWorldForCardBattle,
} from "../domain/cellDivision/cardBattleDeckPolicy.js";
import {
  findAllBattleValidSets,
  getSelectionLinkedBattleHint,
  validateBattleSet,
} from "../domain/cellDivision/cardBattleRules.js";
import { pickBestBattleAiMove } from "../domain/cellDivision/cardBattleAi.js";

const TABLE_SIZE = 10;
const MIN_STAGE_SET = 2;
const MIN_SEQUENCE_SET = 3;
const COMBO_CONTINUE_THRESHOLD = 3;
const ASSIST_WINDOW = 6;
const AI_PICK_STEP_MS = 1000;
const AI_REMOVE_DELAY_MS = 1000;
const AI_DRAW_STEP_MS = 1000;
const AI_PASS_DELAY_MS = 1000;

function pickRandom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function getWorld2PlayerMascotId(aiMascotId) {
  const options = ["yellowpepper", "redpepper", "greenpepper"];
  const filtered = options.filter((item) => item !== aiMascotId);
  return pickRandom(filtered.length ? filtered : options);
}

function removeCardsById(cards, idsToRemove) {
  const idSet = new Set(idsToRemove);
  return cards.filter((card) => !idSet.has(card.cardId));
}

function sumScore(cards) {
  return cards.reduce((sum, card) => sum + (card.scoreValue ?? 1), 0);
}

function inferWorldFromLevelId(levelId) {
  const numeric = Number(levelId);
  if (Number.isFinite(numeric)) {
    if (numeric <= 8) return 1;
    if (numeric <= 16) return 2;
    if (numeric <= 24) return 3;
    return 4;
  }

  const match = String(levelId).match(/^w(\d+)/i);
  if (match) return Number(match[1]);
  return 4;
}

function getCardTone(cardType) {
  if (cardType === "name") {
    return { border: "1px solid #1d4ed8", background: "#dbeafe" };
  }
  if (cardType === "description") {
    return { border: "1px solid #7c3aed", background: "#ede9fe" };
  }
  return { border: "1px solid #15803d", background: "#dcfce7" };
}

function winnerMessage(playerScore, aiScore, language) {
  if (playerScore > aiScore) {
    return language === "zh"
      ? `遊戲結束。你勝出，${playerScore} : ${aiScore}`
      : `Game over. You win, ${playerScore} : ${aiScore}`;
  }
  if (aiScore > playerScore) {
    return language === "zh"
      ? `遊戲結束。AI 勝出，${playerScore} : ${aiScore}`
      : `Game over. AI wins, ${playerScore} : ${aiScore}`;
  }
  return language === "zh"
    ? `遊戲結束。平手，${playerScore} : ${aiScore}`
    : `Game over. Draw, ${playerScore} : ${aiScore}`;
}

function getSetTypeLabel(setType, language) {
  if (setType === "sequence") return language === "zh" ? "排序組合" : "Sequence";
  if (setType === "same-stage") return language === "zh" ? "同概念組合" : "Same-concept";
  if (setType === "pass") return language === "zh" ? "略過" : "Pass";
  return setType;
}

function compareHintSets(a, b) {
  const aComboPriority = a.size >= 3 ? 1 : 0;
  const bComboPriority = b.size >= 3 ? 1 : 0;
  if (bComboPriority !== aComboPriority) return bComboPriority - aComboPriority;
  if (b.size !== a.size) return b.size - a.size;
  if (a.setType !== b.setType) {
    if (a.setType === "sequence") return -1;
    if (b.setType === "sequence") return 1;
  }
  return 0;
}

function buildHintState(set) {
  if (!set) return { cardIds: [], orderMap: {}, setType: null, size: 0 };
  const orderMap = {};
  if (set.setType === "sequence") {
    set.cards.forEach((card, index) => {
      orderMap[card.cardId] = index + 1;
    });
  }
  return {
    cardIds: set.cards.map((card) => card.cardId),
    orderMap,
    setType: set.setType,
    size: set.size,
  };
}

function renderCardMain(card, language, compact = false) {
  const mainFontSize = compact ? 18 : 26;
  const descFontSize = compact ? 14 : 20;

  if (card.cardType === "name") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: compact ? 92 : 132,
          width: "100%",
          textAlign: "center",
        }}
      >
        <div style={{ fontWeight: 700, lineHeight: 1.24, fontSize: mainFontSize }}>
          {language === "zh" ? card.labelZh : card.labelEn}
        </div>
      </div>
    );
  }

  if (card.cardType === "description") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: compact ? 92 : 132,
          width: "100%",
          textAlign: "center",
        }}
      >
        <div
          style={{ fontWeight: 700, lineHeight: 1.28, fontSize: descFontSize }}
          dangerouslySetInnerHTML={{
            __html: language === "zh" ? card.textZh : card.textEn,
          }}
        />
      </div>
    );
  }

  const imageKey = card.imageKey || null;
  const src = imageKey ? imageMap[imageKey] : null;
  if (!src) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        minHeight: compact ? 92 : 132,
      }}
    >
      <img
        src={src}
        alt={imageKey}
        style={{
          maxWidth: "100%",
          maxHeight: compact ? 84 : 124,
          objectFit: "contain",
          borderRadius: 8,
          background: "#fff",
        }}
      />
    </div>
  );
}

function HeaderActionButton({ theme, children, onClick }) {
  return (
    <ToolButton
      onClick={onClick}
      theme={theme}
      style={{ padding: "8px 14px", fontSize: 14 }}
    >
      {children}
    </ToolButton>
  );
}

function PlayerAvatarCard({ theme, language, score, capturedCount, reaction, mascotId, mascotLabel }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "60px minmax(0, 1fr)",
        gap: 10,
        alignItems: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          width: 60,
          height: 60,
        }}
      >
        <BioParkMascot
          mascotId={mascotId}
          expression={reaction === "happy" || reaction === "combo" ? "congrats" : reaction === "worried" ? "worried" : "idle"}
          size={60}
          theme={theme}
          label={mascotLabel}
        />
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 800, color: theme.palette.primary, marginBottom: 4 }}>
          {language === "zh" ? "你的分數" : "Your score"}
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: theme.palette.text, lineHeight: 1 }}>
          {score}
        </div>
        <div style={{ color: theme.palette.textSoft, marginTop: 6 }}>
          {language === "zh" ? `已取得 ${capturedCount} 張卡` : `${capturedCount} cards captured`}
        </div>
      </div>
    </div>
  );
}

function AiAvatarCard({ theme, language, score, capturedCount, mascotId, expression, mascotLabel }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "60px minmax(0, 1fr)",
        gap: 10,
        alignItems: "center",
      }}
    >
      <BioParkMascot
        mascotId={mascotId}
        expression={expression}
        size={60}
        theme={theme}
        label={mascotLabel}
      />

      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 800, color: theme.palette.primary, marginBottom: 4 }}>
          {language === "zh" ? "AI 分數" : "AI score"}
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: theme.palette.text, lineHeight: 1 }}>
          {score}
        </div>
        <div style={{ color: theme.palette.textSoft, marginTop: 6 }}>
          {language === "zh" ? `已取得 ${capturedCount} 張卡` : `${capturedCount} cards captured`}
        </div>
      </div>
    </div>
  );
}

function StatusSpeechCard({ theme, language, mascotId, mascotLabel, expression, statusLine, boardHint, message }) {
  return (
    <div
      style={{
        height: "100%",
        borderRadius: 16,
        padding: "10px 14px",
        background: theme.palette.bgSoft,
        border: `1px solid ${theme.palette.border}`,
        display: "grid",
        gap: 6,
        alignContent: "start",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <div style={{ fontWeight: 800, color: theme.palette.text }}>{statusLine}</div>
      <div style={{ color: theme.palette.textSoft, lineHeight: 1.35 }}>{boardHint}</div>
      <div style={{ minHeight: 20, color: theme.palette.text, lineHeight: 1.3 }}>
        {message || (language === "zh" ? "請找出下一組合法組合。" : "Find the next valid set.")}
      </div>
    </div>
  );
}

function CardTile({
  card,
  language,
  selected = false,
  disabled = false,
  onClick = null,
  compact = false,
  hinted = false,
  hintOrder = null,
  aiHighlighted = false,
  incoming = false,
}) {
  const tone = getCardTone(card.cardType);

  let borderColor = tone.border;
  let background = tone.background;
  let transform = "translateY(0)";
  let boxShadow = bioParkUiTokens.shadow.soft;

  if (selected) {
    borderColor = "2px solid #ef6c5b";
    background = "#fff2ee";
    transform = "translateY(-2px)";
    boxShadow = "0 10px 22px rgba(216, 75, 63, 0.18)";
  }

  if (hinted) {
    borderColor = "2px solid #16a34a";
    background = "#eefcf3";
    boxShadow = "0 10px 22px rgba(22, 163, 74, 0.18)";
  }

  if (aiHighlighted) {
    borderColor = "2px solid #22c55e";
    background = "#e9f9ef";
    transform = "translateY(-4px)";
    boxShadow = "0 14px 28px rgba(34, 197, 94, 0.22)";
  }

  if (incoming) {
    borderColor = "2px solid #f59e0b";
    background = "#fff8e6";
    boxShadow = "0 14px 28px rgba(245, 158, 11, 0.20)";
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{
        position: "relative",
        width: "100%",
        minHeight: compact ? 102 : 148,
        borderRadius: 16,
        padding: compact ? 8 : 10,
        cursor: disabled ? "default" : "pointer",
        transition:
          "transform 0.20s ease, box-shadow 0.20s ease, border-color 0.20s ease, background 0.20s ease, opacity 0.20s ease",
        opacity: disabled && !selected && !hinted && !aiHighlighted && !incoming ? 0.92 : 1,
        boxShadow,
        transform,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...tone,
        border: borderColor,
        background,
      }}
    >
      {hintOrder != null && (
        <div
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            width: 24,
            height: 24,
            borderRadius: "999px",
            background: "#16a34a",
            color: "#fff",
            fontSize: 13,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {hintOrder}
        </div>
      )}
      {renderCardMain(card, language, compact)}
    </button>
  );
}

export default function CardBattlePage({
  language,
  onLanguageChange,
  levelId,
  sourceLevelId,
  worldId,
  onBack,
  onOpenGuide,
  onNextLevel,
  onCompleteLevel,
}) {
  const [imageVariant, setImageVariant] = useState("plant");
  const [deck, setDeck] = useState([]);
  const [tableCards, setTableCards] = useState([]);
  const [playerCaptured, setPlayerCaptured] = useState([]);
  const [aiCaptured, setAiCaptured] = useState([]);
  const [selectedCardIds, setSelectedCardIds] = useState([]);
  const [turn, setTurn] = useState("player");
  const [pendingTurnStart, setPendingTurnStart] = useState(false);
  const [message, setMessage] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [lastAiMove, setLastAiMove] = useState(null);
  const [hintIndex, setHintIndex] = useState(0);
  const [activeHint, setActiveHint] = useState({
    cardIds: [],
    orderMap: {},
    setType: null,
    size: 0,
  });
  const [aiAnimating, setAiAnimating] = useState(false);
  const [aiHighlightedIds, setAiHighlightedIds] = useState([]);
  const [incomingCardIds, setIncomingCardIds] = useState([]);
  const aiTurnInFlightRef = useRef(false);
  const [playerReaction, setPlayerReaction] = useState("idle");
  const [aiExpression, setAiExpression] = useState("idle");
  const [statusExpression, setStatusExpression] = useState("think");

  const levelConfig = cardBattleLevelConfig[levelId] || {};
  const battleWorld = useMemo(() => getWorldForCardBattle(levelId), [levelId]);
  const resolvedWorldId = useMemo(() => {
    if (worldId) return worldId;
    if (levelConfig.worldOverride) return `world${levelConfig.worldOverride}`;
    return `world${inferWorldFromLevelId(levelId)}`;
  }, [levelConfig.worldOverride, levelId, worldId]);
  const resolvedWorldNumber = useMemo(() => {
    const match = String(resolvedWorldId ?? "").match(/world(\d+)/);
    return match ? Number(match[1]) : inferWorldFromLevelId(levelId);
  }, [resolvedWorldId, levelId]);
  const numericLevelId = useMemo(() => {
    if (typeof levelId === "number") return levelId;
    const direct = Number(levelId);
    if (Number.isFinite(direct) && String(levelId).trim() !== "") return direct;
    const match = String(levelId ?? "").match(/l(\d+)/i);
    return match ? Number(match[1]) : 1;
  }, [levelId]);
  const theme = useMemo(() => getBioParkTheme(resolvedWorldId, levelId), [resolvedWorldId, levelId]);
  const mascotLabel = language === "zh" ? "辣椒" : "Pepper";
  const aiMascotId = theme.mascotId;
  const playerMascotId = useMemo(() => {
    if (resolvedWorldId === "world2") return getWorld2PlayerMascotId(aiMascotId);
    return aiMascotId;
  }, [aiMascotId, resolvedWorldId]);
  const hintMode = levelConfig.hintMode ?? "button";
  const targetScore = levelConfig.targetScore ?? 15;

  const playerScore = useMemo(() => sumScore(playerCaptured), [playerCaptured]);
  const aiScore = useMemo(() => sumScore(aiCaptured), [aiCaptured]);

  const selectedCards = useMemo(
    () => selectedCardIds.map((id) => tableCards.find((card) => card.cardId === id)).filter(Boolean),
    [selectedCardIds, tableCards]
  );

  const currentValidSets = useMemo(
    () =>
      findAllBattleValidSets({
        tableCards,
        world: battleWorld,
        minStageSet: MIN_STAGE_SET,
        minSequenceSet: MIN_SEQUENCE_SET,
      }),
    [battleWorld, tableCards]
  );

  const sortedHintCandidates = useMemo(
    () => [...currentValidSets.allSets].sort(compareHintSets),
    [currentValidSets]
  );

  const selectedSetStatus = useMemo(
    () =>
      validateBattleSet(selectedCards, {
        world: battleWorld,
        minStageSet: MIN_STAGE_SET,
        minSequenceSet: MIN_SEQUENCE_SET,
      }),
    [battleWorld, selectedCards]
  );

  const persistentTurnStatus = useMemo(() => {
    if (gameOver) {
      return language === "zh" ? "本局已結束。" : "This game is over.";
    }
    if (aiAnimating) {
      return language === "zh" ? "AI 回合" : "AI turn";
    }
    if (turn === "player") {
      return language === "zh" ? "你的回合。" : "Your turn.";
    }
    return language === "zh" ? "AI 回合。" : "AI turn.";
  }, [aiAnimating, gameOver, language, turn]);

  useEffect(() => {
    if (hintMode !== "selection-linked") return;
    if (!selectedCards.length) {
      setActiveHint({ cardIds: [], orderMap: {}, setType: null, size: 0 });
      return;
    }

    const linkedSet = getSelectionLinkedBattleHint({
      selectedCards,
      tableCards,
      world: battleWorld,
      minStageSet: MIN_STAGE_SET,
      minSequenceSet: MIN_SEQUENCE_SET,
    });
    setActiveHint(buildHintState(linkedSet));
  }, [battleWorld, hintMode, selectedCards, tableCards]);

  function getBoardSummary(validSets = currentValidSets.allSets) {
    if (!validSets.length) {
      return language === "zh"
        ? "桌面目前沒有合法組合。"
        : "There is currently no valid set on the table.";
    }

    const longest = Math.max(...validSets.map((set) => set.size));
    return language === "zh"
      ? `桌面目前有 ${validSets.length} 組合法組合。最長組合有 ${longest} 張。`
      : `There are currently ${validSets.length} valid sets on the table. The longest set has ${longest} cards.`;
  }

  function resetReactionStates(nextTurn = "player") {
    setPlayerReaction("idle");
    setAiExpression(nextTurn === "ai" ? "think" : "idle");
    setStatusExpression(nextTurn === "ai" ? "think" : "idle");
  }

  function startNewGame(nextLevelId = levelId) {
    const nextConfig = cardBattleLevelConfig[nextLevelId] || {};
    const variantPool = nextConfig.allowedImageVariants || ["plant", "animal"];
    const nextImageVariant = pickRandom(variantPool);
    const builtDeck = buildCardBattleDeck({ level: nextLevelId, imageVariant: nextImageVariant });

    const initialDraw = drawAssistedBattleCards({
      deck: builtDeck,
      tableCards: [],
      revealCount: TABLE_SIZE,
      minStageSet: MIN_STAGE_SET,
      minSequenceSet: MIN_SEQUENCE_SET,
      assistWindow: ASSIST_WINDOW,
      world: getWorldForCardBattle(nextLevelId),
    });

    setImageVariant(nextImageVariant);
    setDeck(initialDraw.remainingDeck);
    setTableCards(initialDraw.drawn);
    setPlayerCaptured([]);
    setAiCaptured([]);
    setSelectedCardIds([]);
    setTurn("player");
    setPendingTurnStart(true);
    setMessage("");
    setGameOver(false);
    setLastAiMove(null);
    setHintIndex(0);
    setActiveHint({ cardIds: [], orderMap: {}, setType: null, size: 0 });
    setAiAnimating(false);
    setAiHighlightedIds([]);
    setIncomingCardIds([]);
    resetReactionStates("player");
  }

  useEffect(() => {
    startNewGame(levelId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);

  function maybeFinishGame(nextDeck, nextTable, nextPlayerCaptured, nextAiCaptured) {
    const valid = findAllBattleValidSets({
      tableCards: nextTable,
      world: battleWorld,
      minStageSet: MIN_STAGE_SET,
      minSequenceSet: MIN_SEQUENCE_SET,
    });

    const nextPlayerScore = sumScore(nextPlayerCaptured);
    const nextAiScore = sumScore(nextAiCaptured);

    if (nextPlayerScore >= targetScore || nextAiScore >= targetScore) {
      setDeck(nextDeck);
      setTableCards(nextTable);
      setPlayerCaptured(nextPlayerCaptured);
      setAiCaptured(nextAiCaptured);
      setSelectedCardIds([]);
      setGameOver(true);
      setPendingTurnStart(false);
      setAiAnimating(false);
      setMessage(winnerMessage(nextPlayerScore, nextAiScore, language));
      return true;
    }

    if (nextDeck.length === 0 && valid.allSets.length === 0) {
      setDeck(nextDeck);
      setTableCards(nextTable);
      setPlayerCaptured(nextPlayerCaptured);
      setAiCaptured(nextAiCaptured);
      setSelectedCardIds([]);
      setGameOver(true);
      setPendingTurnStart(false);
      setAiAnimating(false);
      setMessage(winnerMessage(nextPlayerScore, nextAiScore, language));
      return true;
    }

    return false;
  }

  function refillTable(currentDeck, currentTable) {
    const need = Math.max(0, TABLE_SIZE - currentTable.length);
    if (need === 0) {
      return { nextDeck: currentDeck, nextTable: currentTable, drawn: [] };
    }

    const refillResult = drawAssistedBattleCards({
      deck: currentDeck,
      tableCards: currentTable,
      revealCount: need,
      minStageSet: MIN_STAGE_SET,
      minSequenceSet: MIN_SEQUENCE_SET,
      assistWindow: ASSIST_WINDOW,
      world: battleWorld,
    });

    return {
      nextDeck: refillResult.remainingDeck,
      nextTable: [...currentTable, ...refillResult.drawn],
      drawn: refillResult.drawn,
    };
  }

  function ensurePlayableAtTurnStart(currentDeck, currentTable) {
    let deckNow = currentDeck;
    let tableNow = currentTable;

    const currentValid = findAllBattleValidSets({
      tableCards: tableNow,
      world: battleWorld,
      minStageSet: MIN_STAGE_SET,
      minSequenceSet: MIN_SEQUENCE_SET,
    });

    if (currentValid.allSets.length > 0) {
      return {
        nextDeck: deckNow,
        nextTable: tableNow,
        repaired: false,
        validSets: currentValid.allSets,
      };
    }

    if (tableNow.length > 0 && deckNow.length > 0) {
      const removed = tableNow.slice(0, 1);
      const remaining = tableNow.slice(1);
      const refillResult = drawAssistedBattleCards({
        deck: deckNow,
        tableCards: remaining,
        revealCount: 1,
        minStageSet: MIN_STAGE_SET,
        minSequenceSet: MIN_SEQUENCE_SET,
        assistWindow: ASSIST_WINDOW,
        world: battleWorld,
      });
      tableNow = [...remaining, ...refillResult.drawn];
      deckNow = [...refillResult.remainingDeck, ...removed];
    }

    const afterAssist = findAllBattleValidSets({
      tableCards: tableNow,
      world: battleWorld,
      minStageSet: MIN_STAGE_SET,
      minSequenceSet: MIN_SEQUENCE_SET,
    });

    return {
      nextDeck: deckNow,
      nextTable: tableNow,
      repaired: true,
      validSets: afterAssist.allSets,
    };
  }

  useEffect(() => {
    if (gameOver || !pendingTurnStart) return;

    const ensured = ensurePlayableAtTurnStart(deck, tableCards);
    setDeck(ensured.nextDeck);
    setTableCards(ensured.nextTable);
    setPendingTurnStart(false);

    if (turn === "player") {
      setMessage(language === "zh" ? "請找出下一組合法組合。" : "Find the next valid set.");
      setStatusExpression("idle");
    } else {
      setMessage(language === "zh" ? "辣椒正在觀察桌面。" : "Pepper is scanning the table.");
      setStatusExpression("think");
    }

    maybeFinishGame(ensured.nextDeck, ensured.nextTable, playerCaptured, aiCaptured);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingTurnStart, gameOver]);

  useEffect(() => {
    if (gameOver || pendingTurnStart || turn !== "ai" || aiTurnInFlightRef.current) return;

    let cancelled = false;
    const deckSnapshot = deck;
    const tableSnapshot = tableCards;
    const aiCapturedSnapshot = aiCaptured;
    const playerCapturedSnapshot = playerCaptured;
    const languageSnapshot = language;
    const worldSnapshot = battleWorld;

    async function runAiTurn() {
      aiTurnInFlightRef.current = true;
      try {
        setAiAnimating(true);
        setAiHighlightedIds([]);
        setIncomingCardIds([]);
        setSelectedCardIds([]);
        setActiveHint({ cardIds: [], orderMap: {}, setType: null, size: 0 });
        setAiExpression("think");
        setStatusExpression("think");
        setMessage(languageSnapshot === "zh" ? "辣椒正在思考。" : "Pepper is thinking.");

        const bestMove = pickBestBattleAiMove({
          tableCards: tableSnapshot,
          world: worldSnapshot,
          minStageSet: MIN_STAGE_SET,
          minSequenceSet: MIN_SEQUENCE_SET,
        });

        if (!bestMove) {
          await wait(AI_PASS_DELAY_MS);
          if (cancelled) return;
          setLastAiMove({ setType: "pass", size: 0, cards: [] });
          setAiExpression("idle");
          setStatusExpression("idle");
          setMessage(languageSnapshot === "zh" ? "AI 略過。輪到你。" : "The AI passes. Your turn.");
          setAiAnimating(false);
          setTurn("player");
          setPendingTurnStart(true);
          return;
        }

        const takenIds = bestMove.cards.map((card) => card.cardId);
        const highlightIds = [];
        for (const cardId of takenIds) {
          await wait(AI_PICK_STEP_MS);
          if (cancelled) return;
          highlightIds.push(cardId);
          setAiHighlightedIds([...highlightIds]);
        }

        await wait(AI_REMOVE_DELAY_MS);
        if (cancelled) return;

        const remainingTable = removeCardsById(tableSnapshot, takenIds);
        const nextAiCaptured = [...aiCapturedSnapshot, ...bestMove.cards];
        const refillResult = refillTable(deckSnapshot, remainingTable);
        const aiCanContinue =
          bestMove.size >= COMBO_CONTINUE_THRESHOLD &&
          findAllBattleValidSets({
            tableCards: refillResult.nextTable,
            world: worldSnapshot,
            minStageSet: MIN_STAGE_SET,
            minSequenceSet: MIN_SEQUENCE_SET,
          }).allSets.length > 0;

        setLastAiMove(bestMove);
        setTableCards(remainingTable);
        setAiCaptured(nextAiCaptured);
        setAiHighlightedIds([]);
        setAiExpression(aiCanContinue ? "congrats" : "happy");
        setStatusExpression(aiCanContinue ? "worried" : "think");

        let progressiveTable = remainingTable;
        setDeck(refillResult.nextDeck);
        for (const drawnCard of refillResult.drawn) {
          await wait(AI_DRAW_STEP_MS);
          if (cancelled) return;
          progressiveTable = [...progressiveTable, drawnCard];
          setIncomingCardIds([drawnCard.cardId]);
          setTableCards(progressiveTable);
        }
        setIncomingCardIds([]);

        const moveMessage =
          languageSnapshot === "zh"
            ? `AI 取走 ${bestMove.size} 張（${getSetTypeLabel(bestMove.setType, languageSnapshot)}）。`
            : `AI takes ${bestMove.size} cards (${getSetTypeLabel(bestMove.setType, languageSnapshot)}).`;

        setMessage(
          aiCanContinue
            ? languageSnapshot === "zh"
              ? `${moveMessage} AI 觸發連擊。`
              : `${moveMessage} AI continues the combo.`
            : moveMessage
        );

        if (maybeFinishGame(refillResult.nextDeck, progressiveTable, playerCapturedSnapshot, nextAiCaptured)) {
          return;
        }

        setAiAnimating(false);
        if (aiCanContinue) {
          setTurn("ai");
          setPendingTurnStart(true);
        } else {
          setTurn("player");
          setPendingTurnStart(true);
        }
      } catch (error) {
        console.error("AI turn failed", error);
        if (!cancelled) {
          setAiAnimating(false);
          setAiHighlightedIds([]);
          setIncomingCardIds([]);
          setAiExpression("idle");
          setStatusExpression("idle");
          setMessage(languageSnapshot === "zh" ? "AI 回合出現問題，已交回玩家。" : "The AI turn failed. Control returns to the player.");
          setTurn("player");
          setPendingTurnStart(true);
        }
      } finally {
        aiTurnInFlightRef.current = false;
      }
    }

    runAiTurn();

    return () => {
      cancelled = true;
    };
  }, [battleWorld, gameOver, levelId, pendingTurnStart, turn]);

  function toggleCardSelection(cardId) {
    if (gameOver || pendingTurnStart || turn !== "player" || aiAnimating) return;
    setSelectedCardIds((current) =>
      current.includes(cardId) ? current.filter((id) => id !== cardId) : [...current, cardId]
    );
  }

  function handleTakeSelected() {
    if (gameOver || pendingTurnStart || turn !== "player" || aiAnimating) return;
    if (!selectedSetStatus.ok) return;

    const takenIds = new Set(selectedCardIds);
    const takenCards = selectedCardIds
      .map((id) => tableCards.find((card) => card.cardId === id))
      .filter(Boolean);

    const remainingTable = tableCards.filter((card) => !takenIds.has(card.cardId));
    const nextPlayerCaptured = [...playerCaptured, ...takenCards];
    const refillResult = refillTable(deck, remainingTable);

    const canContinue =
      takenCards.length >= COMBO_CONTINUE_THRESHOLD &&
      findAllBattleValidSets({
        tableCards: refillResult.nextTable,
        world: battleWorld,
        minStageSet: MIN_STAGE_SET,
        minSequenceSet: MIN_SEQUENCE_SET,
      }).allSets.length > 0;

    const moveMessage =
      language === "zh"
        ? `你取走 ${takenCards.length} 張（${getSetTypeLabel(selectedSetStatus.setType, language)}）。`
        : `You take ${takenCards.length} cards (${getSetTypeLabel(selectedSetStatus.setType, language)}).`;

    setDeck(refillResult.nextDeck);
    setTableCards(refillResult.nextTable);
    setPlayerCaptured(nextPlayerCaptured);
    setSelectedCardIds([]);
    setActiveHint({ cardIds: [], orderMap: {}, setType: null, size: 0 });
    setPlayerReaction(canContinue ? "combo" : "happy");
    setAiExpression(canContinue ? "worried" : "idle");
    setStatusExpression(canContinue ? "congrats" : "idle");
    setMessage(
      canContinue
        ? language === "zh"
          ? `${moveMessage} 你可繼續連擊。`
          : `${moveMessage} You may continue the combo.`
        : moveMessage
    );

    if (maybeFinishGame(refillResult.nextDeck, refillResult.nextTable, nextPlayerCaptured, aiCaptured)) {
      return;
    }

    if (canContinue) {
      setTurn("player");
      setPendingTurnStart(false);
    } else {
      setTurn("ai");
      setPendingTurnStart(true);
    }
  }

  function handlePass() {
    if (gameOver || pendingTurnStart || turn !== "player" || aiAnimating) return;
    setSelectedCardIds([]);
    setActiveHint({ cardIds: [], orderMap: {}, setType: null, size: 0 });
    setPlayerReaction("worried");
    setAiExpression("think");
    setStatusExpression("think");
    setMessage(language === "zh" ? "你略過。AI 回合。" : "You pass. AI turn.");
    setTurn("ai");
    setPendingTurnStart(true);
  }

  function handleHints() {
    if (hintMode !== "button") return;

    if (!sortedHintCandidates.length) {
      setActiveHint({ cardIds: [], orderMap: {}, setType: null, size: 0 });
      setMessage(language === "zh" ? "目前沒有可用提示。" : "No hint available right now.");
      return;
    }

    const nextSet = sortedHintCandidates[hintIndex % sortedHintCandidates.length];
    setActiveHint(buildHintState(nextSet));
    setHintIndex((current) => current + 1);

    if (nextSet.setType === "sequence") {
      setMessage(
        language === "zh"
          ? `提示：這是一組排序組合，共 ${nextSet.size} 張。請按綠色編號次序點選。`
          : `Hint: this is a sequence set with ${nextSet.size} cards. Select them in the green numbered order.`
      );
    } else {
      setMessage(
        language === "zh"
          ? `提示：這是一組同概念組合，共 ${nextSet.size} 張。`
          : `Hint: this is a same-concept set with ${nextSet.size} cards.`
      );
    }
  }

  const boardHint = getBoardSummary();
  const playerWon = gameOver && playerScore > aiScore;
  const aiWon = gameOver && aiScore > playerScore;

  useEffect(() => {
    if (!gameOver || !playerWon) return;
    onCompleteLevel?.({
      worldId: resolvedWorldId,
      levelId: sourceLevelId ?? `w${resolvedWorldNumber}l${numericLevelId}`,
      perfect: true,
    });
  }, [gameOver, playerWon, resolvedWorldId, resolvedWorldNumber, numericLevelId, onCompleteLevel]);

  return (
    <div style={buildBioParkPageStyle(theme, { padding: bioParkUiTokens.spacing.lg })}>
      <div style={{ maxWidth: 1480, margin: "0 auto", display: "grid", gap: 12 }}>
        <style>{`.cb-keyword { color: #c62828; font-weight: 800; }`}</style>

        <div
          style={buildBioParkCardStyle(theme, {
            padding: 12,
            display: "grid",
            gap: 10,
          })}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) auto",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                fontSize: 30,
                fontWeight: 800,
                color: theme.palette.text,
                lineHeight: 1.06,
              }}
            >
              {language === "zh"
                ? `細胞分裂卡牌對戰 · Level ${levelId}`
                : `Cell Division Card Battle · Level ${levelId}`}
            </div>

            <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <LanguageSegmentedToggle
                language={language}
                onChange={onLanguageChange}
                theme={theme}
              />
               {onOpenGuide ? (
                <HeaderActionButton theme={theme} onClick={() => onOpenGuide(worldId)}>
                  {language === "zh" ? "攻略" : "Guide"}
                </HeaderActionButton>
              ) : null}
              <HeaderActionButton theme={theme} onClick={onBack}>
                {language === "zh" ? "返回" : "Back"}
              </HeaderActionButton>
            </div>
          </div>
<div
  style={{
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 280px",
    gap: 12,
    alignItems: "stretch",
  }}
>
  <QuestionCard theme={theme} style={{ padding: 10, minHeight: 120 }}>
    <StatusSpeechCard
      theme={theme}
      language={language}
      mascotId={aiMascotId}
      mascotLabel={mascotLabel}
      expression={statusExpression}
      statusLine={persistentTurnStatus}
      boardHint={boardHint}
      message={message}
    />
  </QuestionCard>

  <QuestionCard theme={theme} style={{ padding: 10, minHeight: 120 }}>
    <AiAvatarCard
      theme={theme}
      language={language}
      score={aiScore}
      capturedCount={aiCaptured.length}
      mascotId={aiMascotId}
      expression={aiExpression}
      mascotLabel={mascotLabel}
    />
  </QuestionCard>
</div>
         </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 280px",
            gap: 12,
            alignItems: "end",
          }}
        >
          <div style={{ display: "grid", gap: 12 }}>
            <QuestionCard theme={theme} style={{ minHeight: 138, padding: 12 }}>
              <div style={{ fontWeight: 800, marginBottom: 8, color: theme.palette.primary }}>
                {language === "zh" ? "AI 上一手" : "AI last move"}
              </div>

              {!lastAiMove ? (
                <div
                  style={{
                    minHeight: 76,
                    display: "grid",
                    placeItems: "center",
                    color: theme.palette.textSoft,
                  }}
                >
                  {language === "zh" ? "暫時未有行動。" : "No move yet."}
                </div>
              ) : lastAiMove.setType === "pass" ? (
                <div
                  style={{
                    minHeight: 76,
                    display: "grid",
                    placeItems: "center",
                    color: theme.palette.textSoft,
                  }}
                >
                  {language === "zh" ? "AI 略過。" : "The AI passed."}
                </div>
              ) : (
                <div>
                  <div style={{ marginBottom: 8, color: theme.palette.textSoft }}>
                    {`${getSetTypeLabel(lastAiMove.setType, language)} · ${lastAiMove.size} ${
                      language === "zh" ? "張" : "cards"
                    }`}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))",
                      gap: 8,
                    }}
                  >
                    {lastAiMove.cards.map((card, index) => (
                      <CardTile
                        key={card.cardId}
                        card={card}
                        language={language}
                        compact
                        disabled
                        hintOrder={lastAiMove.setType === "sequence" ? index + 1 : null}
                      />
                    ))}
                  </div>
                </div>
              )}
            </QuestionCard>

            <QuestionCard
              theme={theme}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                gap: 10,
                padding: 12,
              }}
            >
             <div style={{ fontWeight: 800, color: theme.palette.primary }}>
              {language === "zh" ? "桌面卡牌" : "Table cards"}
            </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                  gap: 10,
                  alignItems: "stretch",
                }}
              >
                {tableCards.map((card) => {
                  const selected = selectedCardIds.includes(card.cardId);
                  const hinted = activeHint.cardIds.includes(card.cardId);
                  const hintOrder =
                    activeHint.setType === "sequence" ? activeHint.orderMap[card.cardId] ?? null : null;

                  return (
                    <CardTile
                      key={card.cardId}
                      card={card}
                      language={language}
                      compact
                      selected={selected}
                      hinted={hinted}
                      hintOrder={hintOrder}
                      aiHighlighted={aiHighlightedIds.includes(card.cardId)}
                      incoming={incomingCardIds.includes(card.cardId)}
                      disabled={gameOver || pendingTurnStart || turn !== "player" || aiAnimating}
                      onClick={() => toggleCardSelection(card.cardId)}
                    />
                  );
                })}
              </div>
            </QuestionCard>
          </div>

          <div
  style={{
    display: "grid",
    gridTemplateRows: "minmax(0, 1fr) auto",
    gap: 12,
    alignItems: "stretch",
    minHeight: 0,
  }}
>
  <QuestionCard
  theme={theme}
  style={{
    padding: 10,
    minHeight: 0,
    display: "flex",
    alignItems: "center",
    boxSizing: "border-box",
  }}
>
  <PlayerAvatarCard
    theme={theme}
    language={language}
    score={playerScore}
    capturedCount={playerCaptured.length}
    reaction={playerReaction}
    mascotId={playerMascotId}
    mascotLabel={mascotLabel}
  />
</QuestionCard>

  <QuestionCard
    theme={theme}
    style={{
      display: "grid",
      gap: 10,
      alignSelf: "stretch",
      padding: 12,
    }}
  >
              <div style={{ fontWeight: 800, color: theme.palette.primary }}>
                {language === "zh" ? "玩家操作" : "Player controls"}
              </div>

              <div
                style={{
                  borderRadius: 14,
                  padding: "10px 12px",
                  background: theme.palette.bgSoft,
                  border: `1px solid ${theme.palette.border}`,
                  color: selectedSetStatus.ok ? theme.palette.success : theme.palette.warning,
                  fontWeight: 700,
                  lineHeight: 1.35,
                  minHeight: 92,
                  display: "grid",
                  alignContent: "start",
                  gap: 6,
                }}
              >
                <div>
                  {selectedCardIds.length === 0
                    ? language === "zh"
                      ? "未選擇卡牌。"
                      : "No cards selected."
                    : selectedSetStatus.ok
                      ? language === "zh"
                        ? `合法組合：${getSetTypeLabel(selectedSetStatus.setType, language)}`
                        : `Valid set: ${getSetTypeLabel(selectedSetStatus.setType, language)}`
                      : language === "zh"
                        ? "目前選牌不是合法組合。排序組合必須按正確次序點選。"
                        : "Current selection is not a valid set. Sequence must be selected in the correct order."}
                </div>

                {hintMode === "button" && activeHint.setType && (
                  <div style={{ color: theme.palette.textSoft, fontWeight: 600, lineHeight: 1.3 }}>
                    {activeHint.setType === "sequence"
                      ? language === "zh"
                        ? `提示：排序組合，共 ${activeHint.size} 張。請按綠色編號次序點選。`
                        : `Hint: sequence set with ${activeHint.size} cards. Select in the green numbered order.`
                      : language === "zh"
                        ? `提示：同概念組合，共 ${activeHint.size} 張。`
                        : `Hint: same-concept set with ${activeHint.size} cards.`}
                  </div>
                )}

                {hintMode === "selection-linked" && selectedCardIds.length > 0 && (
                  <div style={{ color: theme.palette.textSoft, fontWeight: 600, lineHeight: 1.3 }}>
                    {activeHint.cardIds.length > 0
                      ? language === "zh"
                        ? "已顯示可能相關牌。"
                        : "Possible related cards are highlighted."
                      : language === "zh"
                        ? "目前未找到明顯相關牌。"
                        : "No obvious related cards found for the current selection."}
                  </div>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: hintMode === "button" ? "repeat(3, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                <ToolButton
                  onClick={handlePass}
                  disabled={gameOver || pendingTurnStart || turn !== "player" || aiAnimating}
                  theme={theme}
                  style={{ width: "100%", justifyContent: "center", padding: "8px 10px", fontSize: 14 }}
                >
                  {language === "zh" ? "略過" : "Pass"}
                </ToolButton>

                {hintMode === "button" && (
                  <ToolButton
                    onClick={handleHints}
                    disabled={gameOver || pendingTurnStart || turn !== "player" || aiAnimating}
                    theme={theme}
                    style={{ width: "100%", justifyContent: "center", padding: "8px 10px", fontSize: 14 }}
                  >
                    {language === "zh" ? "提示" : "Hints"}
                  </ToolButton>
                )}

                <ToolButton
                  onClick={() => startNewGame(levelId)}
                  theme={theme}
                  style={{ width: "100%", justifyContent: "center", padding: "8px 10px", fontSize: 14 }}
                >
                  {language === "zh" ? "重新開始" : "Restart"}
                </ToolButton>
              </div>

              <ToolButton
                onClick={handleTakeSelected}
                disabled={gameOver || pendingTurnStart || turn !== "player" || aiAnimating || !selectedSetStatus.ok}
                theme={theme}
                style={{ width: "100%", justifyContent: "center", padding: "12px 14px", fontSize: 17, fontWeight: 800 }}
              >
                {language === "zh" ? "取走所選卡" : "Take Selected"}
              </ToolButton>
            </QuestionCard>
          </div>
        </div>

        {gameOver ? (
          <OverlayBackdrop>
            <BioParkClearPanel
              worldId={resolvedWorldId}
              theme={theme}
              mascotExpression={playerWon ? "congrats" : aiWon ? "worried" : "think"}
              mascotLabel={mascotLabel}
              title={
                playerWon
                  ? language === "zh"
                    ? "本局勝出"
                    : "You Win"
                  : aiWon
                    ? language === "zh"
                      ? "本局落敗"
                      : "AI Wins"
                    : language === "zh"
                      ? "本局平手"
                      : "Draw"
              }
              message={message}
              primaryAction={
              playerWon && onNextLevel ? (
               <ToolButton onClick={onNextLevel} theme={theme}>
                {language === "zh" ? "下一關" : "Next Level"}
               </ToolButton>
               ) : null
              }
              secondaryAction={
               <>
               <ToolButton onClick={() => startNewGame(levelId)} theme={theme}>
                {language === "zh" ? "再玩一次" : "Play Again"}
               </ToolButton>
               <ToolButton onClick={onBack} theme={theme}>
                {language === "zh" ? "返回" : "Back"}
              </ToolButton>
              </>
              }
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: bioParkUiTokens.spacing.md,
                }}
              >
                <div
                  style={buildBioParkCardStyle(theme, {
                    padding: 14,
                    background: theme.palette.bgSoft,
                    textAlign: "center",
                  })}
                >
                  <div style={{ fontSize: 14, color: theme.palette.textSoft, marginBottom: 4 }}>
                    {language === "zh" ? "你的分數" : "Your score"}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: theme.palette.text }}>{playerScore}</div>
                </div>
                <div
                  style={buildBioParkCardStyle(theme, {
                    padding: 14,
                    background: theme.palette.bgSoft,
                    textAlign: "center",
                  })}
                >
                  <div style={{ fontSize: 14, color: theme.palette.textSoft, marginBottom: 4 }}>
                    {language === "zh" ? "AI 分數" : "AI score"}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: theme.palette.text }}>{aiScore}</div>
                </div>
              </div>
            </BioParkClearPanel>
          </OverlayBackdrop>
        ) : null}
      </div>
    </div>
  );
}
