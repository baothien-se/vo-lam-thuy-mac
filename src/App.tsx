import { useEffect, useRef } from 'react';
import { audioManager } from './audio/audioManager';
import { MAPS } from './data/maps';
import { inputManager } from './game/input/inputManager';
import { InkRenderer } from './game/render/renderer';
import { useGameStore } from './store/useGameStore';
import { SkillWheel } from './ui/controls/SkillWheel';
import { VirtualJoystick } from './ui/controls/VirtualJoystick';
import { useIsTouchMobile } from './ui/hooks/useIsTouchMobile';
import { BottomActionBar } from './ui/hud/BottomActionBar';
import { GameHud } from './ui/hud/GameHud';
import { CharacterPanel } from './ui/panels/CharacterPanel';
import { DungeonPanel } from './ui/panels/DungeonPanel';
import { EncounterModal } from './ui/panels/EncounterModal';
import { InventoryPanel } from './ui/panels/InventoryPanel';
import { ManualsPanel } from './ui/panels/ManualsPanel';
import { MapPanel } from './ui/panels/MapPanel';
import { MarketPanel } from './ui/panels/MarketPanel';
import { MountPanel } from './ui/panels/MountPanel';
import { NpcPanel } from './ui/panels/NpcPanel';
import { SettingsPanel } from './ui/panels/SettingsPanel';
import { StoryCutsceneModal } from './ui/panels/StoryCutsceneModal';
import { StoryJournalPanel } from './ui/panels/StoryJournalPanel';
import { ModeResultModal } from './ui/screens/ModeResultModal';
import { TitleScreen } from './ui/screens/TitleScreen';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const activePanel = useGameStore((s) => s.activePanel);
  const isTouchMobile = useIsTouchMobile();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<InkRenderer | null>(null);

  useEffect(() => {
    const unlockOnce = () => {
      audioManager.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  useEffect(() => {
    if (screen !== 'playing') return;

    const renderer = (rendererRef.current ??= new InkRenderer());

    const detachKeys = inputManager.attach({
      onPotionHp: () => useGameStore.getState().usePotion('hp'),
      onPotionMp: () => useGameStore.getState().usePotion('mp'),
      onToggleAuto: () => useGameStore.getState().toggleAutoCombat(),
      onToggleMount: () => useGameStore.getState().toggleMount(),
      onAutoPathQuest: () => useGameStore.getState().startQuestAutoPath(),
      onRageBurst: () => useGameStore.getState().triggerRageOverdrive(),
      onTogglePanel: (p) => useGameStore.getState().togglePanel(p),
      onEscape: () => {
        const s = useGameStore.getState();
        if (s.activeCutsceneId) s.closeCutscene();
        else if (s.activeNpc) s.openNpc(null);
        else if (s.activePanel) s.setPanel(null);
        else s.setPanel('settings');
      },
      onInteract: () => useGameStore.getState().interactNearby(),
    });

    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      renderer.resize(w, h, dpr);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const onVisibility = () => {
      const hidden = document.hidden;
      audioManager.setPaused(hidden);
      const sim = useGameStore.getState().sim;
      if (sim && hidden) sim.state.paused = true;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const saveTimer = setInterval(() => {
      useGameStore.getState().saveNow(true);
    }, 10000);

    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const store = useGameStore.getState();
      const sim = store.sim;
      const canvas = canvasRef.current;

      if (sim && canvas) {
        const input = inputManager.sample();
        const events = sim.step(dt, input);
        renderer.ingestEvents(events, store.locale);

        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderer.render(ctx, sim.state, dt, store.locale);
        }

        hudAccum += dt;
        if (events.length > 0 || hudAccum >= 0.066) {
          hudAccum = 0;
          store.syncHud(events);
        }
      }

      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(saveTimer);
      detachKeys();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [screen]);

  if (screen === 'title') {
    return <TitleScreen />;
  }

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType !== 'mouse') return;
    audioManager.unlock();
    const sim = useGameStore.getState().sim;
    if (!sim) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const zoom = rect.width < 640 ? 0.76 : 0.96;
    const map = MAPS[sim.state.mapId];
    const halfViewW = (rect.width * 0.5) / zoom;
    const halfViewH = (rect.height * 0.5) / zoom;
    const camX =
      map.width > halfViewW * 2
        ? Math.max(halfViewW, Math.min(map.width - halfViewW, sim.state.cameraX))
        : map.width * 0.5;
    const camY =
      map.height > halfViewH * 2
        ? Math.max(halfViewH, Math.min(map.height - halfViewH, sim.state.cameraY))
        : map.height * 0.5;
    const worldX = camX + (e.clientX - rect.left - rect.width * 0.5) / zoom;
    const worldY = camY + (e.clientY - rect.top - rect.height * 0.5) / zoom;
    inputManager.setClickTarget(worldX, worldY);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e0c0a]">
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="block w-full h-full touch-none"
      />
      <GameHud />
      {isTouchMobile ? (
        <>
          <VirtualJoystick />
          <SkillWheel />
        </>
      ) : (
        <BottomActionBar />
      )}

      {activePanel === 'inventory' && <InventoryPanel />}
      {activePanel === 'character' && <CharacterPanel />}
      {activePanel === 'manuals' && <ManualsPanel />}
      {activePanel === 'map' && <MapPanel />}
      {activePanel === 'dungeon' && <DungeonPanel />}
      {activePanel === 'mounts' && <MountPanel />}
      {activePanel === 'market' && <MarketPanel />}
      {activePanel === 'story' && <StoryJournalPanel />}
      {activePanel === 'settings' && <SettingsPanel />}

      <NpcPanel />
      <EncounterModal />
      <StoryCutsceneModal />
      <ModeResultModal />
    </div>
  );
}
