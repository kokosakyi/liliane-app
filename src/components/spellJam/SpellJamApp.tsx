import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AgeLevel,
  CharacterId,
  ContestantAnimation,
  GameMode,
  GameSettings,
  JumbotronState,
  LifelineState,
  PlayerSlot,
  ProgressData,
  RoundSummaryData,
  Screen,
  WordDeckFilter,
  WordEntry,
} from './types/game';
import { AGE_LEVEL_MAP, getWordsForLevel, shuffleWords } from './data/wordDatabase';
import { CHARACTER_MAP } from './data/characters';
import { loadProgress, loadSettings, saveProgress, saveSettings } from './services/storage';
import { soundEngine } from './services/soundEngine';
import { speechEngine } from './services/speechEngine';
import { lookupDictionary } from './services/dictionaryApi';
import { SpellJamScene } from './scene/SpellJamScene';
import { TitleScreen } from './components/TitleScreen';
import { CharacterSelect } from './components/CharacterSelect';
import { GameHUD, PRIZE_LADDER } from './components/GameHUD';
import { RoundSummary } from './components/RoundSummary';
import { SettingsDialog } from './components/SettingsDialog';
import { ParentLabDialog } from './components/ParentLabDialog';
import './SpellJam.css';

const PRAISE_LINES = [
  'Spectacular spelling!',
  'You are a shining star!',
  'Barnaby and Buzzby are cheering!',
  'Way to go, superstar!',
  'Brilliant job!',
  'Ooh, so sharp!',
];

interface LilianeProfile {
  id?: string;
  childName?: string;
  selectedTier?: number;
}

export interface SpellJamAppProps {
  profile?: LilianeProfile;
  soundEnabled?: boolean;
  onRecordWorldProgress?: (
    worldId: string,
    payload: {
      activityId?: string | null;
      earnedStars?: number;
      bonusStars?: number;
      metaPatch?: Record<string, unknown> | null;
    }
  ) => void;
  onEarnBonusStars?: (starsCount: number) => void;
  onBack?: () => void;
}

function tierToAgeLevel(tier?: number): AgeLevel {
  if (tier === 1) return 1;
  if (tier === 2) return 2;
  if (tier === 3) return 3;
  if (tier === 4) return 4;
  return 2;
}

function buildInitialPlayers(childName: string, ageLevel: AgeLevel): PlayerSlot[] {
  return [
    {
      id: 'p1',
      name: childName || 'Maya',
      characterId: 'maya',
      isAI: false,
      ageLevel,
      score: 0,
      streak: 0,
      eliminated: false,
      wordsCorrect: 0,
      wordsAttempted: 0,
    },
    {
      id: 'p2',
      name: 'Leo',
      characterId: 'leo',
      isAI: true,
      ageLevel,
      score: 0,
      streak: 0,
      eliminated: false,
      wordsCorrect: 0,
      wordsAttempted: 0,
    },
    {
      id: 'p3',
      name: 'Zara',
      characterId: 'zara',
      isAI: true,
      ageLevel,
      score: 0,
      streak: 0,
      eliminated: false,
      wordsCorrect: 0,
      wordsAttempted: 0,
    },
  ];
}

export function SpellJamApp({
  profile,
  soundEnabled = true,
  onRecordWorldProgress,
  onEarnBonusStars,
  onBack,
}: SpellJamAppProps) {
  const profileId = profile?.id || 'default';
  const defaultAge = tierToAgeLevel(profile?.selectedTier);

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings(profileId));
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress(profileId));
  const [screen, setScreen] = useState<Screen>('title');
  const [mode, setMode] = useState<GameMode>('practice');
  const [ageLevel, setAgeLevel] = useState<AgeLevel>(defaultAge);
  const [deckFilter, setDeckFilter] = useState<WordDeckFilter>('age');

  const [players, setPlayers] = useState<PlayerSlot[]>(() =>
    buildInitialPlayers(profile?.childName || 'Maya', defaultAge)
  );
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [contestantAnims, setContestantAnims] = useState<Record<string, ContestantAnimation>>({});
  const [hostSpeaking, setHostSpeaking] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [parentLabOpen, setParentLabOpen] = useState(false);

  const [deck, setDeck] = useState<WordEntry[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [currentWord, setCurrentWord] = useState<WordEntry>(() => getWordsForLevel(defaultAge)[0]);
  const [typed, setTyped] = useState('');
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'typing' | 'peek' | 'correct' | 'wrong' | 'victory'>('idle');
  const [feedbackText, setFeedbackText] = useState('');
  const [activeClueTab, setActiveClueTab] = useState<'sentence' | 'definition' | 'origin'>('sentence');
  const [celebrating, setCelebrating] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const [lifelines, setLifelines] = useState<LifelineState>({
    revealLetter: false,
    wordChoices: false,
    skipWord: false,
  });
  const [wordChoices, setWordChoices] = useState<string[] | null>(null);
  const [timeLeft, setTimeLeft] = useState(48);
  const [maxTime, setMaxTime] = useState(48);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [sessionBestStreak, setSessionBestStreak] = useState(0);
  const [correctWords, setCorrectWords] = useState<string[]>([]);
  const [missedWords, setMissedWords] = useState<string[]>([]);
  const [summary, setSummary] = useState<RoundSummaryData | null>(null);
  const [aiTurnActive, setAiTurnActive] = useState(false);
  const [audioMap, setAudioMap] = useState<Record<string, string>>({});

  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);
  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    speechEngine.onSpeakingChange = (speaking) => setHostSpeaking(speaking);
    return () => {
      speechEngine.onSpeakingChange = null;
      speechEngine.stop();
      soundEngine.stopAll();
      clearTimers();
    };
  }, [clearTimers]);

  useEffect(() => {
    soundEngine.setSfxEnabled(soundEnabled && settings.sfxEnabled);
    soundEngine.setMusicEnabled(soundEnabled && settings.musicEnabled);
    saveSettings(settings, profileId);
  }, [soundEnabled, settings, profileId]);

  useEffect(() => {
    saveProgress(progress, profileId);
  }, [progress, profileId]);

  useEffect(() => {
    if (!settings.speakLetters) return;
    if (settings.letterVoice === 'auto') {
      speechEngine.preloadLetters('girl');
      speechEngine.preloadLetters('boy');
    } else {
      speechEngine.preloadLetters(settings.letterVoice);
    }
  }, [settings.speakLetters, settings.letterVoice]);

  useEffect(() => {
    const onFirstPointer = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', onFirstPointer);
    };
    window.addEventListener('pointerdown', onFirstPointer);
    return () => window.removeEventListener('pointerdown', onFirstPointer);
  }, []);

  useEffect(() => {
    if (screen !== 'playing' || !currentWord) return;
    if (currentWord.audioUrl || audioMap[currentWord.word]) return;
    let cancelled = false;
    void lookupDictionary(currentWord.word).then((res) => {
      if (!cancelled && res?.audioUrl) {
        setAudioMap((prev) => ({ ...prev, [currentWord.word]: res.audioUrl! }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [screen, currentWord, audioMap]);

  const setPlayerAnim = useCallback((playerId: string, anim: ContestantAnimation) => {
    setContestantAnims((prev) => ({ ...prev, [playerId]: anim }));
  }, []);

  const speakCurrentWord = useCallback(
    (wordObj: WordEntry = currentWord, forceSlow = false) => {
      if (!soundEnabled) return;
      const slow = forceSlow || settings.speechRate === 'slow';
      const url = wordObj.audioUrl || audioMap[wordObj.word];
      void speechEngine.speakWord(wordObj.word, { slow, audioUrl: url });
    },
    [soundEnabled, currentWord, settings.speechRate, audioMap]
  );

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUpdatePlayer = useCallback((index: number, patch: Partial<PlayerSlot>) => {
    setPlayers((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
    if (index === 0 && patch.ageLevel) {
      setAgeLevel(patch.ageLevel);
    }
  }, []);

  const handleSelectMainChar = useCallback((id: CharacterId) => {
    soundEngine.playClick();
    const prof = CHARACTER_MAP[id];
    setPlayers((prev) => {
      const updated = prev.map((p, i) => (i === 0 ? { ...p, characterId: id } : p));
      const used = new Set<CharacterId>([id]);
      const pool: CharacterId[] = ['maya', 'leo', 'zara', 'finn', 'hana', 'mateo'];
      return updated.map((p, i) => {
        if (i === 0) return p;
        if (!used.has(p.characterId)) {
          used.add(p.characterId);
          return p;
        }
        const replacement = pool.find((c) => !used.has(c)) || 'finn';
        used.add(replacement);
        return { ...p, characterId: replacement, name: p.isAI ? CHARACTER_MAP[replacement].name : p.name };
      });
    });
    if (soundEnabled && settings.speakLetters) {
      speechEngine.speakLetter('a', prof.voiceGender);
    }
  }, [soundEnabled, settings.speakLetters]);

  const finalizeRoundSummary = useCallback(
    (
      finalMode: GameMode,
      won: boolean,
      coins: number,
      corr: string[],
      miss: string[],
      bestStr: number,
      finalPlayers: PlayerSlot[],
      prizeReached?: string,
      winnerName?: string
    ) => {
      clearTimers();
      setAiTurnActive(false);
      setCelebrating(true);
      setConfettiKey((k) => k + 1);
      soundEngine.playFanfare();

      const earnedStars = won ? 3 : corr.length >= 3 ? 2 : 1;
      onRecordWorldProgress?.('spellJam', {
        activityId: `${finalMode}-lvl-${ageLevel}`,
        earnedStars,
        bonusStars: won ? 1 : 0,
        metaPatch: {
          lastMode: finalMode,
          lastPlayedAt: new Date().toISOString(),
        },
      });
      if (!onRecordWorldProgress) {
        onEarnBonusStars?.(earnedStars);
      }

      setProgress((prev) => {
        const mastered = new Set(prev.masteredWords);
        corr.forEach((w) => mastered.add(w));
        const tricky = new Set(prev.trickyWords);
        miss.forEach((w) => tricky.add(w));
        corr.forEach((w) => tricky.delete(w));

        return {
          ...prev,
          masteredWords: Array.from(mastered),
          trickyWords: Array.from(tricky),
          starCoins: prev.starCoins + coins,
          trophiesWon: prev.trophiesWon + (won && (finalMode === 'competition' || finalMode === 'gameshow') ? 1 : 0),
          gamesPlayed: prev.gamesPlayed + 1,
          bestStreak: Math.max(prev.bestStreak, bestStr),
        };
      });

      setSummary({
        mode: finalMode,
        won,
        coinsEarned: coins,
        correctWords: corr,
        missedWords: miss,
        finalStreak: bestStr,
        prizeReached,
        standings: finalMode === 'competition' ? finalPlayers : undefined,
        winnerName,
      });
      setScreen('summary');
    },
    [clearTimers, ageLevel, onRecordWorldProgress, onEarnBonusStars]
  );

  const drawWordForCompetition = useCallback(
    (player: PlayerSlot, usedWords: Set<string>): WordEntry => {
      const pool = shuffleWords(getWordsForLevel(player.ageLevel, progress.customWords, 'age', progress.trickyWords));
      const fresh = pool.find((w) => !usedWords.has(w.word));
      return fresh || pool[0];
    },
    [progress.customWords, progress.trickyWords]
  );

  const usedCompWordsRef = useRef<Set<string>>(new Set());

  const startSession = useCallback(
    (targetMode: GameMode, overrideFilter?: WordDeckFilter) => {
      clearTimers();
      soundEngine.unlock();
      soundEngine.playClick();

      const activeFilter = overrideFilter || deckFilter;
      const basePool = shuffleWords(
        getWordsForLevel(ageLevel, progress.customWords, activeFilter, progress.trickyWords)
      );
      const count = targetMode === 'practice' ? 8 : targetMode === 'gameshow' ? PRIZE_LADDER.length : 12;
      const builtDeck: WordEntry[] = [];
      for (let i = 0; i < count; i++) {
        builtDeck.push(basePool[i % basePool.length]);
      }

      const resetPlayers = players.map((p, idx) => ({
        ...p,
        ageLevel: idx === 0 ? ageLevel : p.ageLevel,
        score: 0,
        streak: 0,
        eliminated: false,
        wordsCorrect: 0,
        wordsAttempted: 0,
      }));

      setMode(targetMode);
      setPlayers(resetPlayers);
      setActivePlayerIndex(0);
      setDeck(builtDeck);
      setRoundIndex(0);
      setTyped('');
      setRevealedIndices([]);
      setWordChoices(null);
      setFeedbackText('');
      setActiveClueTab('sentence');
      setCelebrating(false);
      setLifelines({ revealLetter: false, wordChoices: false, skipWord: false });
      setSessionCoins(0);
      setSessionStreak(0);
      setSessionBestStreak(0);
      setCorrectWords([]);
      setMissedWords([]);
      setAiTurnActive(false);
      usedCompWordsRef.current = new Set();

      const firstWord =
        targetMode === 'competition'
          ? drawWordForCompetition(resetPlayers[0], usedCompWordsRef.current)
          : builtDeck[0];
      usedCompWordsRef.current.add(firstWord.word);

      setCurrentWord(firstWord);
      const secs = AGE_LEVEL_MAP[ageLevel].gameShowSeconds;
      setMaxTime(secs);
      setTimeLeft(secs);
      setContestantAnims({
        [resetPlayers[0].id]: 'idle',
        [resetPlayers[1].id]: 'idle',
        [resetPlayers[2].id]: 'idle',
      });
      setStatus('idle');
      setScreen('playing');

      schedule(() => {
        speakCurrentWord(firstWord);
      }, 450);
    },
    [
      clearTimers,
      deckFilter,
      ageLevel,
      progress.customWords,
      progress.trickyWords,
      players,
      drawWordForCompetition,
      schedule,
      speakCurrentWord,
    ]
  );

  const runAITurn = useCallback(
    (aiPlayer: PlayerSlot, wordObj: WordEntry, currentRound: number, snapshotPlayers: PlayerSlot[]) => {
      setAiTurnActive(true);
      setStatus('typing');
      setFeedbackText(`${aiPlayer.name} is thinking...`);
      setPlayerAnim(aiPlayer.id, 'thinking');

      const acc = AGE_LEVEL_MAP[aiPlayer.ageLevel].aiAccuracy;
      const willSucceed = Math.random() < acc;
      const attempt = willSucceed ? wordObj.word : wordObj.trickyDecoys[0] || `${wordObj.word}e`;

      let idx = 0;
      const typeNext = () => {
        if (idx < attempt.length) {
          idx++;
          setTyped(attempt.slice(0, idx));
          setPlayerAnim(aiPlayer.id, 'typing');
          soundEngine.playKeyPop(idx);
          schedule(typeNext, 260 + Math.random() * 140);
        } else {
          schedule(() => {
            const updated = snapshotPlayers.map((p) => {
              if (p.id !== aiPlayer.id) return p;
              return {
                ...p,
                wordsAttempted: p.wordsAttempted + 1,
                wordsCorrect: p.wordsCorrect + (willSucceed ? 1 : 0),
                score: p.score + (willSucceed ? 10 : 0),
                streak: willSucceed ? p.streak + 1 : 0,
              };
            });
            setPlayers(updated);

            if (willSucceed) {
              soundEngine.playCorrect(1);
              setStatus('correct');
              setFeedbackText(`🎉 ${aiPlayer.name} spelled "${wordObj.word.toUpperCase()}"!`);
              setPlayerAnim(aiPlayer.id, 'correct');
            } else {
              soundEngine.playGentleMiss();
              setStatus('wrong');
              setFeedbackText(`${aiPlayer.name} tried "${attempt.toUpperCase()}" — it's "${wordObj.word.toUpperCase()}"`);
              setPlayerAnim(aiPlayer.id, 'wrong');
            }

            schedule(() => {
              advanceCompetitionTurn(currentRound + 1, updated, sessionCoins, correctWords, missedWords, sessionBestStreak);
            }, 1500);
          }, 350);
        }
      };

      schedule(typeNext, 900);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [schedule, setPlayerAnim, sessionCoins, correctWords, missedWords, sessionBestStreak]
  );

  const advanceCompetitionTurn = useCallback(
    (
      nextRoundIdx: number,
      latestPlayers: PlayerSlot[],
      coins: number,
      corr: string[],
      miss: string[],
      bestStr: number
    ) => {
      const totalCompTurns = 9;
      if (nextRoundIdx >= totalCompTurns) {
        const sorted = [...latestPlayers].sort((a, b) => b.score - a.score);
        const winner = sorted[0];
        setPlayerAnim(winner.id, 'victory');
        finalizeRoundSummary(
          'competition',
          winner.id === latestPlayers[0].id,
          coins + (winner.id === latestPlayers[0].id ? 100 : 35),
          corr,
          miss,
          bestStr,
          latestPlayers,
          undefined,
          winner.name
        );
        return;
      }

      const nextPlayerIdx = nextRoundIdx % latestPlayers.length;
      const nextPlayer = latestPlayers[nextPlayerIdx];
      const nextWord = drawWordForCompetition(nextPlayer, usedCompWordsRef.current);
      usedCompWordsRef.current.add(nextWord.word);

      setRoundIndex(nextRoundIdx);
      setActivePlayerIndex(nextPlayerIdx);
      setCurrentWord(nextWord);
      setTyped('');
      setRevealedIndices([]);
      setWordChoices(null);
      setStatus('idle');
      setFeedbackText('');
      setAiTurnActive(false);
      setCelebrating(false);
      setPlayerAnim(nextPlayer.id, 'idle');

      schedule(() => {
        speakCurrentWord(nextWord);
        if (nextPlayer.isAI) {
          runAITurn(nextPlayer, nextWord, nextRoundIdx, latestPlayers);
        }
      }, 450);
    },
    [drawWordForCompetition, finalizeRoundSummary, runAITurn, schedule, setPlayerAnim, speakCurrentWord]
  );

  useEffect(() => {
    if (screen !== 'playing' || mode !== 'gameshow') return;
    if (status === 'correct' || status === 'victory' || settingsOpen || parentLabOpen) return;

    if (timeLeft <= 0) {
      soundEngine.playGentleMiss();
      setStatus('wrong');
      setFeedbackText(`⏰ Time's up! The word was "${currentWord.word.toUpperCase()}"`);
      const nextMiss = [...missedWords, currentWord.word];
      setMissedWords(nextMiss);
      setPlayerAnim(players[0].id, 'wrong');
      schedule(() => {
        finalizeRoundSummary(
          'gameshow',
          false,
          sessionCoins,
          correctWords,
          nextMiss,
          sessionBestStreak,
          players,
          roundIndex > 0 ? PRIZE_LADDER[roundIndex - 1] : '$0'
        );
      }, 1700);
      return;
    }

    const id = window.setTimeout(() => {
      if (timeLeft <= 6) soundEngine.playTick(true);
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [
    screen,
    mode,
    status,
    timeLeft,
    settingsOpen,
    parentLabOpen,
    currentWord,
    missedWords,
    players,
    sessionCoins,
    correctWords,
    sessionBestStreak,
    roundIndex,
    finalizeRoundSummary,
    schedule,
    setPlayerAnim,
  ]);

  const handleSubmit = useCallback(
    (overrideAttempt?: string) => {
      if (screen !== 'playing' || aiTurnActive || status === 'correct' || status === 'peek') return;
      const attempt = (overrideAttempt ?? typed).trim().toLowerCase();
      if (!attempt) return;

      const target = currentWord.word.toLowerCase();
      const activeP = players[activePlayerIndex] || players[0];

      if (attempt === target) {
        const nextStreak = sessionStreak + 1;
        const nextBest = Math.max(sessionBestStreak, nextStreak);
        const earned = mode === 'gameshow' ? 40 + nextStreak * 10 : mode === 'competition' ? 30 : 20;
        const nextCoins = sessionCoins + earned;
        const nextCorr = correctWords.includes(currentWord.word)
          ? correctWords
          : [...correctWords, currentWord.word];

        soundEngine.playCorrect(nextStreak);
        setCelebrating(true);
        setConfettiKey((k) => k + 1);
        setStatus('correct');
        setWordChoices(null);
        setSessionCoins(nextCoins);
        setSessionStreak(nextStreak);
        setSessionBestStreak(nextBest);
        setCorrectWords(nextCorr);
        setPlayerAnim(activeP.id, 'correct');

        const praise = PRAISE_LINES[Math.floor(Math.random() * PRAISE_LINES.length)];
        setFeedbackText(`🎉 ${praise} ${target.toUpperCase()}!`);
        if (soundEnabled) {
          void speechEngine.speakText(praise, { rate: 1.0, pitch: 1.15, cancelFirst: true });
        }

        const updatedPlayers = players.map((p, i) =>
          i === activePlayerIndex
            ? {
                ...p,
                score: p.score + 10,
                streak: p.streak + 1,
                wordsCorrect: p.wordsCorrect + 1,
                wordsAttempted: p.wordsAttempted + 1,
              }
            : p
        );
        setPlayers(updatedPlayers);

        schedule(() => {
          setCelebrating(false);
          if (mode === 'competition') {
            advanceCompetitionTurn(roundIndex + 1, updatedPlayers, nextCoins, nextCorr, missedWords, nextBest);
          } else if (roundIndex + 1 >= deck.length) {
            setPlayerAnim(activeP.id, 'victory');
            finalizeRoundSummary(
              mode,
              true,
              nextCoins + (mode === 'gameshow' ? 200 : 50),
              nextCorr,
              missedWords,
              nextBest,
              updatedPlayers,
              mode === 'gameshow' ? PRIZE_LADDER[PRIZE_LADDER.length - 1] : undefined
            );
          } else {
            const nextIdx = roundIndex + 1;
            const nextW = deck[nextIdx];
            setRoundIndex(nextIdx);
            setCurrentWord(nextW);
            setTyped('');
            setRevealedIndices([]);
            setWordChoices(null);
            setStatus('idle');
            setFeedbackText('');
            setActiveClueTab('sentence');
            setPlayerAnim(activeP.id, 'idle');
            setTimeLeft(maxTime);
            schedule(() => speakCurrentWord(nextW), 350);
          }
        }, 1650);
      } else {
        soundEngine.playGentleMiss();
        setPlayerAnim(activeP.id, 'wrong');
        setSessionStreak(0);
        const nextMiss = missedWords.includes(currentWord.word)
          ? missedWords
          : [...missedWords, currentWord.word];
        setMissedWords(nextMiss);

        if (mode === 'practice') {
          setStatus('wrong');
          setFeedbackText('💛 Almost! Try again — tap Phonics or Peek for a hint!');
          schedule(() => {
            setTyped('');
            setStatus('idle');
            setPlayerAnim(activeP.id, 'thinking');
          }, 1250);
        } else if (mode === 'competition') {
          setStatus('wrong');
          setFeedbackText(`💛 Good try! "${target.toUpperCase()}" is spelled ${currentWord.phonics}.`);
          const updatedPlayers = players.map((p, i) =>
            i === activePlayerIndex ? { ...p, streak: 0, wordsAttempted: p.wordsAttempted + 1 } : p
          );
          setPlayers(updatedPlayers);
          schedule(() => {
            advanceCompetitionTurn(roundIndex + 1, updatedPlayers, sessionCoins, correctWords, nextMiss, sessionBestStreak);
          }, 1850);
        } else {
          setStatus('wrong');
          setFeedbackText(
            `💛 So close! "${target.toUpperCase()}" — you reached ${roundIndex > 0 ? PRIZE_LADDER[roundIndex - 1] : '$100'}!`
          );
          schedule(() => {
            finalizeRoundSummary(
              'gameshow',
              false,
              sessionCoins + 15,
              correctWords,
              nextMiss,
              sessionBestStreak,
              players,
              roundIndex > 0 ? PRIZE_LADDER[roundIndex - 1] : '$0'
            );
          }, 1850);
        }
      }
    },
    [
      screen,
      aiTurnActive,
      status,
      typed,
      currentWord,
      players,
      activePlayerIndex,
      sessionStreak,
      sessionBestStreak,
      mode,
      sessionCoins,
      correctWords,
      missedWords,
      roundIndex,
      deck,
      maxTime,
      soundEnabled,
      schedule,
      setPlayerAnim,
      advanceCompetitionTurn,
      finalizeRoundSummary,
      speakCurrentWord,
    ]
  );

  const handleKeyLetter = useCallback(
    (letter: string) => {
      if (screen !== 'playing' || aiTurnActive || status === 'correct' || status === 'peek') return;
      if (typed.length >= currentWord.word.length) return;
      const next = typed + letter.toLowerCase();
      setTyped(next);
      setStatus('typing');
      setFeedbackText('');
      soundEngine.playKeyPop(next.length);
      const activeP = players[activePlayerIndex] || players[0];
      if (soundEnabled && settings.speakLetters) {
        const charGender = CHARACTER_MAP[activeP.characterId]?.voiceGender || 'girl';
        const resolvedVoice = settings.letterVoice === 'auto' ? charGender : settings.letterVoice;
        speechEngine.speakLetter(letter, resolvedVoice);
      }
      setPlayerAnim(activeP.id, 'typing');
    },
    [screen, aiTurnActive, status, typed, currentWord.word.length, soundEnabled, settings.speakLetters, settings.letterVoice, players, activePlayerIndex, setPlayerAnim]
  );

  const handleBackspace = useCallback(() => {
    if (screen !== 'playing' || aiTurnActive || status === 'correct' || status === 'peek') return;
    if (mode === 'competition' && !settings.allowBackspaceInCompetition) return;
    if (typed.length === 0) return;
    setTyped((prev) => prev.slice(0, -1));
    soundEngine.playBackspace();
  }, [screen, aiTurnActive, status, mode, settings.allowBackspaceInCompetition, typed.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'playing' || settingsOpen || parentLabOpen || aiTurnActive) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyLetter(e.key.toUpperCase());
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === ' ') {
        e.preventDefault();
        speakCurrentWord();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, settingsOpen, parentLabOpen, aiTurnActive, handleKeyLetter, handleBackspace, handleSubmit, speakCurrentWord]);

  const handlePeekWord = useCallback(() => {
    if (status === 'correct' || status === 'peek') return;
    soundEngine.playLifeline();
    setStatus('peek');
    setFeedbackText(`👀 Study closely: ${currentWord.word.toUpperCase()}`);
    schedule(() => {
      setStatus('idle');
      setFeedbackText('');
    }, 2400);
  }, [status, currentWord.word, schedule]);

  const handleUseRevealLetter = useCallback(() => {
    if (lifelines.revealLetter) return;
    soundEngine.playLifeline();
    const target = currentWord.word;
    const nextIdx = Math.min(typed.length, target.length - 1);
    setTyped(target.slice(0, nextIdx + 1));
    setRevealedIndices((prev) => Array.from(new Set([...prev, nextIdx])));
    setLifelines((prev) => ({ ...prev, revealLetter: true }));
    setFeedbackText(`✨ Hint revealed letter #${nextIdx + 1}: "${target[nextIdx].toUpperCase()}"!`);
  }, [lifelines.revealLetter, currentWord.word, typed.length]);

  const handleUseWordChoices = useCallback(() => {
    if (lifelines.wordChoices) return;
    soundEngine.playLifeline();
    setWordChoices(shuffleWords([currentWord.word, ...currentWord.trickyDecoys]));
    setLifelines((prev) => ({ ...prev, wordChoices: true }));
    setFeedbackText('🌟 Pick the sparkling correct spelling!');
  }, [lifelines.wordChoices, currentWord]);

  const handleUseSkip = useCallback(() => {
    if (lifelines.skipWord) return;
    soundEngine.playLifeline();
    const pool = shuffleWords(getWordsForLevel(ageLevel, progress.customWords, 'age', progress.trickyWords));
    const replacement = pool.find((w) => w.word !== currentWord.word) || pool[0];
    setCurrentWord(replacement);
    setTyped('');
    setRevealedIndices([]);
    setWordChoices(null);
    setTimeLeft(maxTime);
    setLifelines((prev) => ({ ...prev, skipWord: true }));
    setFeedbackText('⏭️ Fresh word ready! You got this!');
    schedule(() => speakCurrentWord(replacement), 350);
  }, [lifelines.skipWord, ageLevel, progress.customWords, progress.trickyWords, currentWord.word, maxTime, schedule, speakCurrentWord]);

  const handleAddCustomWords = useCallback((words: WordEntry[]) => {
    setProgress((prev) => {
      const existing = new Set(prev.customWords.map((w) => w.word.toLowerCase()));
      const additions = words.filter((w) => !existing.has(w.word.toLowerCase()));
      return { ...prev, customWords: [...additions, ...prev.customWords] };
    });
  }, []);

  const handleRemoveCustomWord = useCallback((word: string) => {
    setProgress((prev) => ({
      ...prev,
      customWords: prev.customWords.filter((w) => w.word !== word),
    }));
  }, []);

  const jumbotron: JumbotronState = useMemo(() => {
    if (screen === 'title' || screen === 'character-select') {
      return {
        mode: 'menu',
        headerText: 'LIVE FROM STARLIGHT STUDIO',
        subText: 'PICK A MODE & LET’S SPELL!',
        wordLength: 0,
        typed: '',
        revealedIndices: [],
        status: 'idle',
        accentColor: '#38bdf8',
      };
    }

    const activeP = players[activePlayerIndex] || players[0];
    return {
      mode,
      headerText:
        status === 'correct'
          ? 'SPARKLING CORRECT!'
          : status === 'peek'
          ? 'PEEK & REMEMBER!'
          : mode === 'practice'
          ? 'PRACTICE TIME'
          : mode === 'competition'
          ? `${activeP.name.toUpperCase()}’S TURN`
          : 'SPELL-JAM LIVE!',
      subText:
        status === 'correct'
          ? `${currentWord.emoji}  ${currentWord.word.toUpperCase()}  ${currentWord.emoji}`
          : `${currentWord.emoji}  ${currentWord.category.toUpperCase()} • ${currentWord.word.length} LETTERS`,
      wordLength: currentWord.word.length,
      typed,
      revealedIndices,
      revealWord: currentWord.word,
      status: screen === 'summary' ? 'victory' : status,
      accentColor: mode === 'gameshow' ? '#38bdf8' : mode === 'competition' ? '#fbbf24' : '#4ade80',
      prizeLabel: mode === 'gameshow' ? PRIZE_LADDER[roundIndex] : undefined,
    };
  }, [screen, mode, players, activePlayerIndex, status, currentWord, typed, revealedIndices, roundIndex]);

  const handleGoHome = useCallback(() => {
    clearTimers();
    speechEngine.stop();
    setAiTurnActive(false);
    setCelebrating(false);
    setScreen('title');
  }, [clearTimers]);

  return (
    <div className="spelljam-root">
      <div className="canvas-layer">
        <SpellJamScene
          screen={screen}
          mode={mode}
          selectedCharacter={players[0].characterId}
          characterStyle={settings.characterStyle}
          players={players}
          activePlayerIndex={activePlayerIndex}
          contestantAnims={contestantAnims}
          hostSpeaking={hostSpeaking}
          celebrating={celebrating}
          confettiKey={confettiKey}
          jumbotron={jumbotron}
          reducedMotion={settings.reducedStageMotion}
        />
      </div>

      <div className="ui-layer">
        {screen === 'title' && (
          <TitleScreen
            ageLevel={ageLevel}
            onSelectAge={(lvl) => {
              soundEngine.playClick();
              setAgeLevel(lvl);
              handleUpdatePlayer(0, { ageLevel: lvl });
            }}
            deckFilter={deckFilter}
            onSelectDeckFilter={setDeckFilter}
            selectedCharacter={players[0].characterId}
            progress={progress}
            onStartMode={(m) => {
              soundEngine.playClick();
              setMode(m);
              if (m === 'competition') {
                setScreen('character-select');
              } else {
                startSession(m);
              }
            }}
            onOpenCharSelect={() => {
              soundEngine.playClick();
              setScreen('character-select');
            }}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenParentLab={() => setParentLabOpen(true)}
            onExit={() => {
              clearTimers();
              speechEngine.stop();
              soundEngine.stopAll();
              onBack?.();
            }}
          />
        )}

        {screen === 'character-select' && (
          <CharacterSelect
            mode={mode}
            players={players}
            onUpdatePlayer={handleUpdatePlayer}
            onSelectMainChar={handleSelectMainChar}
            onBack={() => setScreen('title')}
            onConfirm={() => startSession(mode)}
          />
        )}

        {screen === 'playing' && (
          <GameHUD
            mode={mode}
            word={currentWord}
            typed={typed}
            revealedIndices={revealedIndices}
            status={status}
            feedbackText={feedbackText}
            activeClueTab={activeClueTab}
            roundIndex={roundIndex}
            totalRounds={deck.length}
            starCoins={progress.starCoins + sessionCoins}
            streak={sessionStreak}
            timeLeft={timeLeft}
            maxTime={maxTime}
            lifelines={lifelines}
            wordChoices={wordChoices}
            players={players}
            activePlayerIndex={activePlayerIndex}
            aiTurnActive={aiTurnActive}
            settings={settings}
            onHome={handleGoHome}
            onOpenSettings={() => setSettingsOpen(true)}
            onToggleMusic={() => updateSettings({ musicEnabled: !settings.musicEnabled })}
            onToggleMotion={() => updateSettings({ reducedStageMotion: !settings.reducedStageMotion })}
            onToggleKeyboardLayout={() =>
              updateSettings({ keyboardLayout: settings.keyboardLayout === 'abc' ? 'qwerty' : 'abc' })
            }
            onSpeakWord={() => speakCurrentWord(currentWord)}
            onSpeakPhonics={() => {
              if (soundEnabled) void speechEngine.speakPhonics(currentWord.word, currentWord.phonics);
            }}
            onSelectClue={(tab) => {
              setActiveClueTab(tab);
              if (!soundEnabled) return;
              if (tab === 'sentence') void speechEngine.speakText(currentWord.sentence, { rate: 0.9 });
              if (tab === 'definition') void speechEngine.speakText(currentWord.kidDefinition, { rate: 0.9 });
              if (tab === 'origin') void speechEngine.speakText(`From ${currentWord.origin}`, { rate: 0.9 });
            }}
            onPeekWord={handlePeekWord}
            onUseRevealLetter={handleUseRevealLetter}
            onUseWordChoices={handleUseWordChoices}
            onUseSkip={handleUseSkip}
            onPickChoice={(choice) => {
              setTyped(choice);
              handleSubmit(choice);
            }}
            onKeyLetter={handleKeyLetter}
            onBackspace={handleBackspace}
            onSubmit={() => handleSubmit()}
          />
        )}

        {screen === 'summary' && summary && (
          <RoundSummary
            summary={summary}
            onPlayAgain={() => startSession(mode)}
            onPracticeTricky={() => {
              setDeckFilter('tricky');
              startSession('practice', 'tricky');
            }}
            onHome={handleGoHome}
          />
        )}
      </div>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdate={updateSettings}
      />

      <ParentLabDialog
        open={parentLabOpen}
        onClose={() => setParentLabOpen(false)}
        ageLevel={ageLevel}
        progress={progress}
        onAddCustomWords={handleAddCustomWords}
        onRemoveCustomWord={handleRemoveCustomWord}
        onLaunchTrickyPractice={() => {
          setParentLabOpen(false);
          setDeckFilter('tricky');
          startSession('practice', 'tricky');
        }}
      />
    </div>
  );
}

export default SpellJamApp;
