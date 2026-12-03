import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Box, Typography, Card, CardContent, CardActionArea, LinearProgress, Chip, Alert, Snackbar, Tabs, Tab, Paper, FormControlLabel, Switch, IconButton, Button, keyframes, alpha, useTheme, Stack } from '@mui/material';
import Grid from '@mui/material/Grid2';
import * as ReactRouterDOM from 'react-router-dom';
import LockIcon from '@mui/icons-material/Lock';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import HistoryToggleOffIcon from '@mui/icons-material/HistoryToggleOff';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import SchoolIcon from '@mui/icons-material/School';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

import { PROGRAMS, DayTask } from '../data/program30days';
import { MODE_DEFINITIONS, MODE_ORDER } from '../data/modesProgram';
import { useStore } from '../state/store';
import { translations } from '../localization/translations';
import SessionRunner from '../components/SessionRunner';
import EarTrainingSessionRunner from '../components/EarTrainingSessionRunner';
import ModeSessionRunner from '../components/ModeSessionRunner';
import GrooveSessionRunner from '../components/GrooveSessionRunner';
import MicPermissionDialog from '../components/MicPermissionDialog';
import SRSExplainer from '../components/SRSExplainer';
import SRSTimeline from '../components/SRSTimeline';
import { getAllPositionsInRanges, FretPosition } from '../data/fretboard';
import { translateNoteName, translateTextWithNotes } from '../audio/noteUtils';

const { useParams, useNavigate } = ReactRouterDOM as any;

const pulse = keyframes`
  0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 179, 0, 0.4); }
  70% { transform: scale(1.02); box-shadow: 0 0 0 10px rgba(255, 179, 0, 0); }
  100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 179, 0, 0); }
`;

const glow = keyframes`
  0% { border-color: rgba(255, 179, 0, 0.2); box-shadow: 0 0 5px rgba(255, 179, 0, 0.1); }
  50% { border-color: rgba(255, 179, 0, 0.6); box-shadow: 0 0 15px rgba(255, 179, 0, 0.2); }
  100% { border-color: rgba(255, 179, 0, 0.2); box-shadow: 0 0 5px rgba(255, 179, 0, 0.1); }
`;

interface ActiveTaskInfo {
  task: DayTask;
  questions: FretPosition[];
  title: string;
}

const Program: React.FC = () => {
  const { history, settings, updateSettings, srsProgress, isMicEnabled } = useStore();
  const { programId, day } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = translations[settings.language].program;
  
  const [activeTask, setActiveTask] = useState<ActiveTaskInfo | null>(null);
  const [sessionKey, setSessionKey] = useState(0); 
  const [error, setError] = useState<string | null>(null);
  const [micDialogOpen, setMicDialogOpen] = useState(false);
  const [srsExplainerOpen, setSrsExplainerOpen] = useState(false);
  const [pendingTask, setPendingTask] = useState<DayTask | null>(null);
  
  const lastLaunchedRef = useRef<string | null>(null);

  const currentProgramId = useMemo(() => programId || 'fretboard', [programId]);
  const activeProgram = useMemo(() => PROGRAMS.find(p => p.id === currentProgramId) || PROGRAMS[0], [currentProgramId]);

  const filteredDays = useMemo(() => {
    return activeProgram.days.filter(d => settings.isFiveString || !d.isFiveStringOnly);
  }, [activeProgram.days, settings.isFiveString]);

  const sanitizeText = useCallback((task: DayTask, type: 'title' | 'description') => {
    let clean = '';
    if (settings.language === 'fr') clean = (type === 'title' ? task.title_fr : task.description_fr) || (type === 'title' ? task.title : task.description);
    else if (settings.language === 'es') clean = (type === 'title' ? task.title_es : task.description_es) || (type === 'title' ? task.title : task.description);
    else clean = (type === 'title' ? task.title : task.description);

    if (!settings.isFiveString) {
      clean = clean
        .replace(/\s*&\s*B(?![\p{L}\p{M}])/gu, '')
        .replace(/\s*y\s*Si(?![\p{L}\p{M}])/gu, '')
        .replace(/\s*&\s*Si(?![\p{L}\p{M}])/gu, '')
        .replace(/\s*\band\s+B(?![\p{L}\p{M}])/gu, '')
        .replace(/(?<![\p{L}\p{M}])B\s*&\s*/gu, '')
        .replace(/(?<![\p{L}\p{M}])Si\s*&\s*/gu, '')
        .replace(/(?<![\p{L}\p{M}])B\s+string(?![\p{L}\p{M}])/giu, 'lower strings')
        .replace(/(?<![\p{L}\p{M}])Corde\s+Si(?![\p{L}\p{M}])/giu, 'cordes graves')
        .replace(/(?<![\p{L}\p{M}])Cuerda\s+Si(?![\p{L}\p{M}])/giu, 'cuerdas graves')
        .replace(/(?<![\p{L}\p{M}])B:/gu, ':')
        .replace(/(?<![\p{L}\p{M}])Si:/gu, ':')
        .replace(/\s+/g, ' ')
        .trim();
    }
    return translateTextWithNotes(clean, settings.noteNaming);
  }, [settings.isFiveString, settings.noteNaming, settings.language]);

  const onNextAction = useMemo(() => {
    if (!day) return undefined;
    const currentDayNum = parseInt(day);
    const currentIndex = filteredDays.findIndex(d => d.day === currentDayNum);
    if (currentIndex === -1 || currentIndex >= filteredDays.length - 1) return undefined;
    
    const nextTask = filteredDays[currentIndex + 1];
    return {
      label: sanitizeText(nextTask, 'title'),
      action: () => {
        navigate(`/program/${currentProgramId}/day/${nextTask.day}`);
      }
    };
  }, [day, filteredDays, currentProgramId, navigate, sanitizeText]);

  const srsStats = useMemo(() => {
    let dueCount = 0;
    let upNextCount = 0;
    let totalMastered = 0;
    const now = new Date();

    filteredDays.forEach(task => {
      const srs = srsProgress[`${currentProgramId}-day${task.day}`];
      if (srs) {
        if (srs.level === 5) totalMastered++;
        else if (srs.nextReview) {
          const reviewDate = new Date(srs.nextReview);
          if (reviewDate <= now) dueCount++;
          else upNextCount++;
        }
      }
    });

    return { dueCount, upNextCount, totalMastered };
  }, [filteredDays, currentProgramId, srsProgress]);

  const dailyStats = useMemo(() => {
    const stats: Record<number, { bestAcc: number, bestScore: number, isBeginnerBest: boolean, hasProCompletion: boolean }> = {};
    history.forEach(session => {
      if (session.programId === currentProgramId && session.day !== undefined) {
        const dayNum = session.day;
        const current = stats[dayNum];
        const isBetter = !current || session.accuracy > current.bestAcc;
        const isSuccessful = session.accuracy >= settings.minUnlockAccuracy;
        
        if (!current) {
          stats[dayNum] = { 
            bestAcc: session.accuracy, 
            bestScore: session.score, 
            isBeginnerBest: !!session.wasBeginnerMode,
            hasProCompletion: isSuccessful && !session.wasBeginnerMode
          };
        } else {
          if (isSuccessful && !session.wasBeginnerMode) {
            current.hasProCompletion = true;
          }
          if (isBetter) {
            current.bestAcc = session.accuracy;
            current.bestScore = session.score;
            current.isBeginnerBest = !!session.wasBeginnerMode;
          }
        }
      }
    });
    return stats;
  }, [history, currentProgramId, settings.minUnlockAccuracy]);

  const masteredCount = useMemo(() => 
    filteredDays.filter(task => {
      const stats = dailyStats[task.day];
      return stats && stats.bestAcc >= settings.minUnlockAccuracy;
    }).length,
  [filteredDays, dailyStats, settings.minUnlockAccuracy]);
  
  const progressPercent = (masteredCount / (filteredDays.length || 1)) * 100;

  const isTaskUnlocked = useCallback((taskIndex: number) => {
    if (settings.unlockAllExercises) return true;
    if (taskIndex === 0) return true;
    const prevTask = filteredDays[taskIndex - 1];
    const prevStats = dailyStats[prevTask.day];
    return !!(prevStats && prevStats.bestAcc >= settings.minUnlockAccuracy);
  }, [filteredDays, dailyStats, settings.minUnlockAccuracy, settings.unlockAllExercises]);

  const launchTask = useCallback((task: DayTask) => {
    const stringIndices = settings.isFiveString ? task.strings : task.strings.filter(s => s !== 4);
    const pool = getAllPositionsInRanges(task.fretRange[1], stringIndices).filter(p => p.fret >= task.fretRange[0]);
    if (pool.length === 0 && !task.sequence && !task.modeConfig && !task.grooveConfig) { setError(t.noNotesError); return; }

    const finalQuestions: FretPosition[] = [];
    if (!task.sequence && !task.modeConfig && !task.grooveConfig) {
      const targetCount = task.questionCount || 10;
      let lastMidi: number | null = null;
      while (finalQuestions.length < targetCount) {
        const candidates = pool.filter(p => p.midi !== lastMidi);
        const source = candidates.length > 0 ? candidates : pool;
        const pick = source[Math.floor(Math.random() * source.length)];
        finalQuestions.push(pick);
        lastMidi = pick.midi;
      }
    }

    lastLaunchedRef.current = `${currentProgramId}-${task.day}`;
    setActiveTask({ task, questions: finalQuestions, title: sanitizeText(task, 'title') });
    setSessionKey(prev => prev + 1);
  }, [currentProgramId, settings.isFiveString, sanitizeText, t.noNotesError]);

  const handleExitSession = useCallback(() => {
    lastLaunchedRef.current = 'exiting';
    setActiveTask(null);
    setPendingTask(null);
    setMicDialogOpen(false);
    navigate(`/program/${currentProgramId}`, { replace: true });
  }, [currentProgramId, navigate]);

  useEffect(() => {
    if (day) {
      const dayNum = parseInt(day);
      const sessionSlug = `${currentProgramId}-${dayNum}`;
      
      if (lastLaunchedRef.current === 'exiting' || lastLaunchedRef.current === sessionSlug) return;

      const task = filteredDays.find(d => d.day === dayNum);
      if (task) {
        const taskIdx = filteredDays.indexOf(task);
        if (isTaskUnlocked(taskIdx)) {
          if (isMicEnabled) launchTask(task);
          else { setPendingTask(task); setMicDialogOpen(true); }
        } else navigate(`/program/${currentProgramId}`);
      }
    } else {
      setActiveTask(null);
      lastLaunchedRef.current = null;
    }
  }, [day, filteredDays, currentProgramId, isTaskUnlocked, isMicEnabled, launchTask, navigate]);

  const handleStartTask = (task: DayTask) => {
    lastLaunchedRef.current = null;
    navigate(`/program/${currentProgramId}/day/${task.day}`);
  };
  const handleProgramTabChange = (_: any, val: string) => navigate(`/program/${val}`);

  if (activeTask) {
    if (activeTask.task.grooveConfig) {
      return (
        <GrooveSessionRunner
          key={sessionKey}
          day={activeTask.task.day}
          title={activeTask.title}
          description={sanitizeText(activeTask.task, 'description')}
          grooveConfig={activeTask.task.grooveConfig}
          programId={currentProgramId}
          onFinish={handleExitSession}
          onReplay={() => setSessionKey(prev => prev + 1)}
          onNext={onNextAction}
        />
      );
    }
    if (activeTask.task.modeConfig) {
      return (
        <ModeSessionRunner
          key={sessionKey}
          day={activeTask.task.day}
          title={activeTask.title}
          description={sanitizeText(activeTask.task, 'description')}
          modeConfig={activeTask.task.modeConfig}
          sequence={activeTask.task.sequence}
          programId={currentProgramId}
          onFinish={handleExitSession}
          onReplay={() => setSessionKey(prev => prev + 1)}
          onNext={onNextAction}
        />
      );
    }
    if (activeTask.task.isEarTraining) {
      return (
        <EarTrainingSessionRunner 
          key={sessionKey}
          day={activeTask.task.day}
          title={activeTask.title}
          description={sanitizeText(activeTask.task, 'description')}
          sequence={activeTask.task.sequence || []}
          durations={activeTask.task.durations}
          onFinish={handleExitSession}
          onReplay={() => setSessionKey(prev => prev + 1)}
          onNext={onNextAction}
          programId={currentProgramId}
        />
      );
    }
    return (
      <SessionRunner 
        key={sessionKey}
        questions={activeTask.questions} 
        title={activeTask.title}
        onFinish={handleExitSession}
        day={activeTask.task.day}
        programId={currentProgramId}
        onReplay={() => setSessionKey(prev => prev + 1)}
        sequence={activeTask.task.sequence}
        pentatonicConfig={activeTask.task.pentatonicConfig}
        onNext={onNextAction}
      />
    );
  }

  const srsAmber = '#ffb300';

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <MenuBookIcon color="primary" sx={{ fontSize: 32, mr: 1.5 }} />
          <Typography variant="h5" component="h1" fontWeight="900" sx={{ letterSpacing: -1 }}>{t.title}</Typography>
        </Box>
        
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 2, 
            bgcolor: settings.srsEnabled ? alpha(srsAmber, 0.1) : alpha(theme.palette.primary.main, 0.05), 
            px: 2, 
            py: 0.8, 
            borderRadius: 10, 
            border: '2px solid', 
            borderColor: settings.srsEnabled ? srsAmber : alpha(theme.palette.primary.main, 0.1),
            animation: settings.srsEnabled ? `${glow} 3s infinite ease-in-out` : 'none',
            transition: 'all 0.3s ease'
          }}
        >
          <FormControlLabel
            control={<Switch checked={settings.srsEnabled} onChange={(e) => updateSettings({ srsEnabled: e.target.checked })} size="small" color="warning" />}
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="caption" fontWeight="900" sx={{ color: settings.srsEnabled ? srsAmber : 'text.secondary', letterSpacing: 0.5 }}>
                  {settings.srsEnabled ? t.srsStatusActive : t.srsMode}
                </Typography>
                {settings.srsEnabled && <AssignmentTurnedInIcon sx={{ fontSize: 16, color: srsAmber }} />}
              </Stack>
            }
            sx={{ m: 0 }}
          />
          <IconButton size="small" onClick={() => setSrsExplainerOpen(true)} sx={{ color: settings.srsEnabled ? srsAmber : 'primary.main' }}>
            <HelpOutlineIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Compact Settings Reminder Banner */}
      <Paper
        elevation={0}
        sx={{
          px: 2,
          py: 1.25,
          mb: 3,
          borderRadius: 2.5,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.03 : 0.02),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flex: '1 1 280px' }}>
          <SettingsOutlinedIcon fontSize="small" color="primary" sx={{ flexShrink: 0 }} />
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.45, fontSize: '0.84rem' }}>
            {t.settingsReminderText}
          </Typography>
        </Stack>
        <Button
          size="small"
          variant="outlined"
          color="primary"
          startIcon={<SettingsOutlinedIcon fontSize="small" />}
          onClick={() => navigate('/settings')}
          sx={{ fontWeight: 800, borderRadius: 2, textTransform: 'none', flexShrink: 0 }}
        >
          {t.openSettingsBtn}
        </Button>
      </Paper>

      {settings.srsEnabled && (
        <Paper 
          elevation={0} 
          sx={{ 
            p: 3, 
            mb: 4, 
            borderRadius: 3, 
            bgcolor: alpha(srsAmber, 0.05), 
            border: '1px solid', 
            borderColor: alpha(srsAmber, 0.2),
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 3,
            alignItems: 'center'
          }}
        >
          <Box sx={{ textAlign: 'center', minWidth: 140 }}>
             <HistoryToggleOffIcon sx={{ fontSize: 40, color: srsAmber, mb: 1 }} />
             <Typography variant="h6" fontWeight="900" color="warning.main">{t.srsQueueTitle}</Typography>
          </Box>
          <Grid container spacing={2} sx={{ flexGrow: 1 }}>
             <Grid size={{ xs: 6, sm: 4 }}>
               <Paper sx={{ p: 2, textAlign: 'center', bgcolor: srsStats.dueCount > 0 ? alpha(srsAmber, 0.15) : 'background.paper', borderRadius: 2 }}>
                 <Typography variant="h4" fontWeight="900" color={srsStats.dueCount > 0 ? srsAmber : 'text.disabled'}>{srsStats.dueCount}</Typography>
                 <Typography variant="caption" fontWeight="800" sx={{ opacity: 0.7 }}>{t.srsDueToday}</Typography>
               </Paper>
             </Grid>
             <Grid size={{ xs: 6, sm: 4 }}>
               <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
                 <Typography variant="h4" fontWeight="900">{srsStats.upNextCount}</Typography>
                 <Typography variant="caption" fontWeight="800" sx={{ opacity: 0.7 }}>{t.srsUpNext}</Typography>
               </Paper>
             </Grid>
             <Grid size={{ xs: 12, sm: 4 }}>
               <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
                 <Typography variant="h4" fontWeight="900" color="success.main">{srsStats.totalMastered}</Typography>
                 <Typography variant="caption" fontWeight="800" sx={{ opacity: 0.7 }}>{t.mastered}</Typography>
               </Paper>
             </Grid>
          </Grid>
        </Paper>
      )}

      <Box sx={{ mb: 4 }}>
        <Paper sx={{ mb: 3, borderRadius: 2, overflow: 'hidden', border: 'none', bgcolor: 'background.paper' }} elevation={0}>
          <Tabs value={currentProgramId} onChange={handleProgramTabChange} variant="scrollable" scrollButtons="auto" sx={{ px: 1, minHeight: 48 }}>
            {PROGRAMS.map(p => (
              <Tab 
                key={p.id} 
                label={settings.language === 'fr' ? (p.name_fr || p.name) : settings.language === 'es' ? (p.name_es || p.name) : p.name} 
                value={p.id} 
                sx={{ py: 1.5, fontWeight: 700, px: 2 }}
              />
            ))}
          </Tabs>
        </Paper>
        
        <Box sx={{ mb: 3, p: 3, bgcolor: alpha(theme.palette.primary.main, 0.04), borderRadius: 2 }}>
          <Typography variant="h6" fontWeight="800" gutterBottom>
            {settings.language === 'fr' ? (activeProgram.name_fr || activeProgram.name) : settings.language === 'es' ? (activeProgram.name_es || activeProgram.name) : activeProgram.name}
          </Typography>
          <Typography variant="body2" color="textSecondary" gutterBottom sx={{ maxWidth: 740 }}>
            {(settings.language === 'fr' ? activeProgram.description_fr : settings.language === 'es' ? activeProgram.description_es : activeProgram.description) || activeProgram.description} {settings.minUnlockAccuracy}% {t.needAccuracy}.
          </Typography>
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <LinearProgress variant="determinate" value={progressPercent} sx={{ height: 8, borderRadius: 4, bgcolor: 'divider' }} />
            </Box>
            <Typography variant="subtitle2" fontWeight="bold">{masteredCount}/{filteredDays.length} {t.mastered}</Typography>
          </Box>
        </Box>

        {currentProgramId === 'fretboard' && (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.3),
              bgcolor: alpha(theme.palette.primary.main, 0.04),
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 1.25 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <SchoolIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={900} color="primary">
                  {t.fretboardRoadmapTitle}
                </Typography>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                startIcon={<SchoolIcon fontSize="small" />}
                onClick={() => navigate('/theory/geometry')}
                sx={{ fontWeight: 800, borderRadius: 2, textTransform: 'none' }}
              >
                {t.fretboardRoadmapTheoryBtn}
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
              {translateTextWithNotes(t.fretboardRoadmapBody, settings.noteNaming)}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                color="secondary"
                label={translateTextWithNotes(t.fretboardHalfStepChip, settings.noteNaming)}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              <Chip
                size="small"
                color="primary"
                label={t.fretboardRuleOf5Chip}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              {[
                t.fretboardStep1,
                t.fretboardStep2,
                t.fretboardStep3,
                t.fretboardStep4,
              ].map((stepLabel) => (
                <Chip
                  key={stepLabel}
                  size="small"
                  variant="outlined"
                  label={stepLabel}
                  sx={{ fontWeight: 800, borderRadius: 1.5, bgcolor: 'background.paper' }}
                />
              ))}
            </Stack>
          </Paper>
        )}

        {currentProgramId === 'eartraining' && (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.3),
              bgcolor: alpha(theme.palette.primary.main, 0.04),
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 1.25 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <SchoolIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={900} color="primary">
                  {translations[settings.language].earTraining.roadmapTitle}
                </Typography>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                startIcon={<SchoolIcon fontSize="small" />}
                onClick={() => navigate('/theory/basics')}
                sx={{ fontWeight: 800, borderRadius: 2, textTransform: 'none' }}
              >
                {translations[settings.language].earTraining.roadmapTheoryBtn}
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
              {translations[settings.language].earTraining.roadmapBody}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                color="primary"
                label={translations[settings.language].earTraining.randomKeyBadge}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              <Chip
                size="small"
                color="info"
                label={translations[settings.language].earTraining.roadmapGuidedChip}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              {[
                translations[settings.language].earTraining.tierBeginner,
                translations[settings.language].earTraining.tierIntermediate,
                translations[settings.language].earTraining.tierAdvanced,
                translations[settings.language].earTraining.tierElite,
              ].map((tierLabel) => (
                <Chip
                  key={tierLabel}
                  size="small"
                  variant="outlined"
                  label={tierLabel}
                  sx={{ fontWeight: 800, borderRadius: 1.5, bgcolor: 'background.paper' }}
                />
              ))}
            </Stack>
          </Paper>
        )}

        {currentProgramId === 'pentatonic' && (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.3),
              bgcolor: alpha(theme.palette.primary.main, 0.04),
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 1.25 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <SchoolIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={900} color="primary">
                  {translations[settings.language].pentatonic.roadmapTitle}
                </Typography>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                startIcon={<SchoolIcon fontSize="small" />}
                onClick={() => navigate('/theory/pentatonic')}
                sx={{ fontWeight: 800, borderRadius: 2, textTransform: 'none' }}
              >
                {translations[settings.language].pentatonic.roadmapTheoryBtn}
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
              {translations[settings.language].pentatonic.roadmapBody}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                color="info"
                label={translations[settings.language].pentatonic.formulaMajorChip}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              <Chip
                size="small"
                color="warning"
                label={translations[settings.language].pentatonic.formulaMinorChip}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              {[
                translations[settings.language].pentatonic.roadmapStep1,
                translations[settings.language].pentatonic.roadmapStep2,
                translations[settings.language].pentatonic.roadmapStep3,
                translations[settings.language].pentatonic.roadmapStep4,
                translations[settings.language].pentatonic.roadmapStep5,
              ].map((stepLabel) => (
                <Chip
                  key={stepLabel}
                  size="small"
                  variant="outlined"
                  label={stepLabel}
                  sx={{ fontWeight: 800, borderRadius: 1.5, bgcolor: 'background.paper' }}
                />
              ))}
            </Stack>
          </Paper>
        )}

        {currentProgramId === 'modes' && (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.3),
              bgcolor: alpha(theme.palette.primary.main, 0.04),
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 1.25 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <SchoolIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={900} color="primary">
                  {translations[settings.language].modes.roadmapTitle}
                </Typography>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                startIcon={<SchoolIcon fontSize="small" />}
                onClick={() => navigate('/theory/modes')}
                sx={{ fontWeight: 800, borderRadius: 2, textTransform: 'none' }}
              >
                {translations[settings.language].modes.roadmapTheoryBtn}
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
              {translateTextWithNotes(translations[settings.language].modes.roadmapBody, settings.noteNaming)}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {MODE_ORDER.map((modeId) => {
                const m = MODE_DEFINITIONS[modeId];
                const mName = settings.language === 'fr' ? m.name_fr : settings.language === 'es' ? m.name_es : m.name;
                return (
                  <Chip
                    key={modeId}
                    size="small"
                    variant="outlined"
                    label={`${m.modeNumber}. ${mName} (${translateNoteName(m.cMajorParentNote, settings.noteNaming)})`}
                    sx={{ fontWeight: 800, borderRadius: 1.5, bgcolor: 'background.paper' }}
                  />
                );
              })}
            </Stack>
          </Paper>
        )}

        {currentProgramId === 'groove' && (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.3),
              bgcolor: alpha(theme.palette.primary.main, 0.04),
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 1.25 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <SchoolIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={900} color="primary">
                  {translations[settings.language].groove.roadmapTitle}
                </Typography>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                startIcon={<SchoolIcon fontSize="small" />}
                onClick={() => navigate('/theory/groove')}
                sx={{ fontWeight: 800, borderRadius: 2, textTransform: 'none' }}
              >
                {translations[settings.language].groove.roadmapTheoryBtn}
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
              {translations[settings.language].groove.roadmapBody}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                color="primary"
                label={translations[settings.language].groove.roadmapLiveDrumsChip}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              <Chip
                size="small"
                color="warning"
                label={translations[settings.language].groove.roadmapGapClickChip}
                sx={{ fontWeight: 900, borderRadius: 1.5 }}
              />
              {[
                translations[settings.language].groove.roadmapPhase1,
                translations[settings.language].groove.roadmapPhase2,
                translations[settings.language].groove.roadmapPhase3,
                translations[settings.language].groove.roadmapPhase4,
                translations[settings.language].groove.roadmapPhase5,
                translations[settings.language].groove.roadmapPhase6,
              ].map((phaseChip) => (
                <Chip
                  key={phaseChip}
                  size="small"
                  variant="outlined"
                  label={phaseChip}
                  sx={{ fontWeight: 800, borderRadius: 1.5, bgcolor: 'background.paper' }}
                />
              ))}
            </Stack>
          </Paper>
        )}
      </Box>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {filteredDays.map((task, index) => {
          const stats = dailyStats[task.day] || { bestAcc: 0, bestScore: 0, isBeginnerBest: false, hasProCompletion: false };
          const srs = srsProgress[`${currentProgramId}-day${task.day}`] || { level: 0, nextReview: '' };
          const isSuccessful = stats.bestAcc >= settings.minUnlockAccuracy;
          const unlocked = isTaskUnlocked(index);
          const isDue = settings.srsEnabled && srs.nextReview && new Date(srs.nextReview) <= new Date();
          
          // Difficulty indicator for Ear Training
          const sequenceLength = task.sequence?.length || 0;
          const difficultyColor = sequenceLength < 4 ? 'success.main' : sequenceLength < 7 ? 'warning.main' : 'error.main';

          return (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={task.day}>
              <Card 
                sx={{ 
                  height: '100%', 
                  opacity: unlocked ? 1 : 0.6,
                  bgcolor: isDue ? alpha(srsAmber, 0.08) : (isSuccessful ? alpha(theme.palette.success.main, 0.05) : 'background.paper'),
                  border: '2px solid',
                  borderColor: isDue ? srsAmber : (isSuccessful ? alpha(theme.palette.success.main, 0.2) : (unlocked ? 'divider' : 'rgba(0,0,0,0.05)')),
                  animation: isDue ? `${pulse} 2s infinite ease-in-out` : 'none',
                  borderRadius: 3,
                  position: 'relative',
                  transition: 'all 0.2s ease-in-out'
                }}
                elevation={0}
              >
                <CardActionArea onClick={() => handleStartTask(task)} disabled={!unlocked} sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5, alignItems: 'flex-start' }}>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Chip 
                          label={`${t.day} ${index + 1}`} 
                          size="small" 
                          color={isDue ? "warning" : (unlocked ? "primary" : "default")} 
                          sx={{ fontWeight: 900, borderRadius: 1.5, height: 22 }} 
                        />
                        {isDue && (
                          <Chip 
                            label={t.srsBadge} 
                            size="small" 
                            icon={<EventRepeatIcon sx={{ fontSize: '12px !important' }} />}
                            sx={{ fontWeight: 900, height: 22, fontSize: '0.65rem', borderRadius: 1.5, bgcolor: srsAmber, color: '#000' }} 
                          />
                        )}
                        {task.isEarTraining && (
                          <Chip 
                            label={`${t.difficulty}: ${sequenceLength} ${t.notes}`} 
                            size="small" 
                            icon={<SignalCellularAltIcon sx={{ fontSize: '12px !important', color: difficultyColor }} />}
                            sx={{ fontWeight: 900, height: 22, fontSize: '0.65rem', borderRadius: 1.5, bgcolor: alpha(theme.palette.text.primary, 0.05) }} 
                          />
                        )}
                        {task.modeConfig && (
                          <Chip
                            label={
                              task.modeConfig.stepType === 'scale'
                                ? translations[settings.language].modes.badgeScale
                                : task.modeConfig.stepType === 'groove'
                                ? translations[settings.language].modes.badgeGroove
                                : task.modeConfig.stepType === 'improv'
                                ? translations[settings.language].modes.badgeImprovStep
                                : translations[settings.language].modes.badgeSwitch
                            }
                            size="small"
                            color={
                              task.modeConfig.stepType === 'scale'
                                ? 'info'
                                : task.modeConfig.stepType === 'groove'
                                ? 'primary'
                                : task.modeConfig.stepType === 'improv'
                                ? 'warning'
                                : 'secondary'
                            }
                            variant="outlined"
                            sx={{ fontWeight: 900, height: 22, fontSize: '0.65rem', borderRadius: 1.5 }}
                          />
                        )}
                        {task.pentatonicConfig && (
                          <Chip
                            label={
                              task.pentatonicConfig.quality === 'major'
                                ? translations[settings.language].pentatonic.majorBadge
                                : translations[settings.language].pentatonic.minorBadge
                            }
                            size="small"
                            color={task.pentatonicConfig.quality === 'major' ? 'info' : 'warning'}
                            variant="outlined"
                            sx={{ fontWeight: 900, height: 22, fontSize: '0.65rem', borderRadius: 1.5 }}
                          />
                        )}
                        {task.grooveConfig && (
                          <Chip
                            label={
                              translations[settings.language].groove.categories[task.grooveConfig.category] ||
                              task.grooveConfig.category
                            }
                            size="small"
                            color={
                              task.grooveConfig.category === 'pocket'
                                ? 'primary'
                                : task.grooveConfig.category === 'duration'
                                ? 'info'
                                : task.grooveConfig.category === 'syncopation'
                                ? 'secondary'
                                : task.grooveConfig.category === 'ghost'
                                ? 'warning'
                                : task.grooveConfig.category === 'style'
                                ? 'success'
                                : 'error'
                            }
                            variant="outlined"
                            sx={{ fontWeight: 900, height: 22, fontSize: '0.65rem', borderRadius: 1.5 }}
                          />
                        )}
                      </Box>
                      {isSuccessful ? (
                        <CheckCircleIcon color="success" fontSize="small" />
                      ) : (
                        !unlocked && <LockIcon color="disabled" fontSize="small" />
                      )}
                    </Box>
                    <Typography variant="subtitle1" gutterBottom fontWeight="900" sx={{ lineHeight: 1.2 }}>{sanitizeText(task, 'title')}</Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2, fontSize: '0.85rem' }}>{sanitizeText(task, 'description')}</Typography>
                    
                    <Box sx={{ mt: 'auto', display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
                      {!task.grooveConfig && (
                        <Chip label={`${t.fret} ${task.fretRange[0]}-${task.fretRange[1]}`} size="small" variant="outlined" sx={{ borderRadius: 1, fontSize: '0.7rem', fontWeight: 700 }} />
                      )}
                      {task.grooveConfig && (
                        <>
                          <Chip
                            label={`${translations[settings.language].groove.phaseLabel} ${task.grooveConfig.phase}`}
                            size="small"
                            variant="outlined"
                            color="primary"
                            sx={{ borderRadius: 1, fontSize: '0.7rem', fontWeight: 800 }}
                          />
                          <Chip
                            label={`${task.grooveConfig.bpm} BPM`}
                            size="small"
                            variant="outlined"
                            sx={{ borderRadius: 1, fontSize: '0.7rem', fontWeight: 800, fontFamily: '"JetBrains Mono", monospace' }}
                          />
                          {task.grooveConfig.feelLabel === 'swing' && (
                            <Chip
                              label={translations[settings.language].groove.feelSwing}
                              size="small"
                              color="secondary"
                              variant="outlined"
                              sx={{ borderRadius: 1, fontSize: '0.7rem', fontWeight: 800 }}
                            />
                          )}
                          {task.grooveConfig.dropoutBar !== undefined && (
                            <Chip
                              label={translations[settings.language].groove.gapClickBadge}
                              size="small"
                              sx={{
                                borderRadius: 1,
                                fontSize: '0.7rem',
                                fontWeight: 800,
                                bgcolor: alpha(srsAmber, 0.16),
                                color: theme.palette.mode === 'dark' ? srsAmber : '#b26a00',
                              }}
                            />
                          )}
                        </>
                      )}
                      {task.modeConfig && (() => {
                        const modeDef = MODE_DEFINITIONS[task.modeConfig.primaryMode];
                        const mName = settings.language === 'fr' ? modeDef.name_fr : settings.language === 'es' ? modeDef.name_es : modeDef.name;
                        return (
                          <>
                            <Chip
                              label={`${translations[settings.language].modes.modeLabel} ${modeDef.modeNumber} • ${mName}`}
                              size="small"
                              variant="outlined"
                              color="primary"
                              sx={{ borderRadius: 1, fontSize: '0.7rem', fontWeight: 800 }}
                            />
                            <Chip
                              label={`★ ${modeDef.colorDegree} • ${task.modeConfig.progression[0].chordLabel}`}
                              size="small"
                              sx={{
                                borderRadius: 1,
                                fontSize: '0.7rem',
                                fontWeight: 800,
                                bgcolor: alpha(srsAmber, 0.14),
                                color: theme.palette.mode === 'dark' ? srsAmber : '#b26a00',
                              }}
                            />
                          </>
                        );
                      })()}
                      {task.pentatonicConfig && (
                        <Chip
                          label={translations[settings.language].pentatonic.shapeOfFive.replace('{num}', String(task.pentatonicConfig.shapeNumber))}
                          size="small"
                          variant="outlined"
                          color="primary"
                          sx={{ borderRadius: 1, fontSize: '0.7rem', fontWeight: 800 }}
                        />
                      )}
                      
                      {settings.srsEnabled && srs.level > 0 && (
                        <Box sx={{ mt: 1 }}>
                          <SRSTimeline level={srs.level} />
                          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5 }}>
                            <CalendarMonthIcon sx={{ fontSize: 12, color: isDue ? srsAmber : 'text.secondary' }} />
                            <Typography variant="caption" sx={{ color: isDue ? srsAmber : 'text.secondary', fontWeight: 800, fontSize: '0.65rem' }}>
                              {srs.level === 5 ? t.srsMastered : (isDue ? t.srsToday : `${t.srsNext} ${new Date(srs.nextReview).toLocaleDateString()}`)}
                            </Typography>
                          </Stack>
                        </Box>
                      )}
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      
      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert onClose={() => setError(null)} severity="error" variant="filled" sx={{ width: '100%' }}>{error}</Alert>
      </Snackbar>
      <MicPermissionDialog 
        open={micDialogOpen} 
        onClose={() => {
          setMicDialogOpen(false);
          if (!useStore.getState().isMicEnabled && day) {
            setPendingTask(null);
            navigate(`/program/${currentProgramId}`, { replace: true });
          }
        }} 
        onSuccess={() => {
          if (pendingTask) {
            const taskToLaunch = pendingTask;
            setPendingTask(null);
            launchTask(taskToLaunch);
          }
        }} 
      />
      <SRSExplainer open={srsExplainerOpen} onClose={() => setSrsExplainerOpen(false)} />
    </Box>
  );
};

export default Program;