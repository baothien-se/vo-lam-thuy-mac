import type { InputState } from '../types';

export interface HotkeyCallbacks {
  onPotionHp: () => void;
  onPotionMp: () => void;
  onToggleAuto: () => void;
  onToggleMount: () => void;
  onAutoPathQuest: () => void;
  onRageBurst: () => void;
  onTogglePanel: (
    panel: 'inventory' | 'character' | 'manuals' | 'map' | 'settings' | 'mounts' | 'market' | 'dungeon' | 'story'
  ) => void;
  onEscape: () => void;
  onInteract: () => void;
}

export class InputManager {
  private keys = new Set<string>();
  private joyX = 0;
  private joyY = 0;
  private touchBasicHeld = false;
  private pendingS1 = false;
  private pendingS2 = false;
  private pendingUlt = false;
  private pendingDash = false;
  private pendingInteract = false;
  private clickTarget: { x: number; y: number } | null = null;
  private aimAngle: number | null = null;
  private callbacks: HotkeyCallbacks | null = null;

  attach(callbacks: HotkeyCallbacks): () => void {
    this.callbacks = callbacks;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const code = e.code;
      this.keys.add(code);
      this.clickTarget = null;

      if (code === 'Digit1' || code === 'KeyK') this.pendingS1 = true;
      else if (code === 'Digit2' || code === 'KeyL') this.pendingS2 = true;
      else if (code === 'Digit3' || code === 'KeyU') this.pendingUlt = true;
      else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyE') this.pendingDash = true;
      else if (code === 'KeyF') {
        this.pendingInteract = true;
        this.callbacks?.onInteract();
      } else if (code === 'KeyQ') this.callbacks?.onPotionHp();
      else if (code === 'KeyR') this.callbacks?.onPotionMp();
      else if (code === 'KeyZ') this.callbacks?.onToggleAuto();
      else if (code === 'KeyT') this.callbacks?.onToggleMount();
      else if (code === 'KeyG') this.callbacks?.onAutoPathQuest();
      else if (code === 'KeyX') this.callbacks?.onRageBurst();
      else if (code === 'KeyB') this.callbacks?.onTogglePanel('inventory');
      else if (code === 'KeyC') this.callbacks?.onTogglePanel('character');
      else if (code === 'KeyV') this.callbacks?.onTogglePanel('manuals');
      else if (code === 'KeyM') this.callbacks?.onTogglePanel('map');
      else if (code === 'KeyP') this.callbacks?.onTogglePanel('dungeon');
      else if (code === 'KeyH') this.callbacks?.onTogglePanel('mounts');
      else if (code === 'KeyN') this.callbacks?.onTogglePanel('market');
      else if (code === 'KeyO') this.callbacks?.onTogglePanel('story');
      else if (code === 'Escape') this.callbacks?.onEscape();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
    };

    const onBlur = () => {
      this.keys.clear();
      this.joyX = 0;
      this.joyY = 0;
      this.touchBasicHeld = false;
      this.clickTarget = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      this.callbacks = null;
    };
  }

  setJoystick(x: number, y: number): void {
    this.joyX = x;
    this.joyY = y;
    if (Math.hypot(x, y) > 0.1) this.clickTarget = null;
  }

  setTouchBasic(held: boolean): void {
    this.touchBasicHeld = held;
  }

  triggerSkill(slot: 's1' | 's2' | 'ult' | 'dash' | 'interact'): void {
    if (slot === 's1') this.pendingS1 = true;
    else if (slot === 's2') this.pendingS2 = true;
    else if (slot === 'ult') this.pendingUlt = true;
    else if (slot === 'dash') this.pendingDash = true;
    else if (slot === 'interact') this.pendingInteract = true;
  }

  setClickTarget(worldX: number, worldY: number): void {
    this.clickTarget = { x: worldX, y: worldY };
  }

  clearClickTarget(): void {
    this.clickTarget = null;
  }

  sample(): InputState {
    let moveX = this.joyX;
    let moveY = this.joyY;

    if (Math.hypot(moveX, moveY) < 0.08) {
      let kx = 0;
      let ky = 0;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky += 1;
      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        moveX = kx / len;
        moveY = ky / len;
      }
    }

    const input: InputState = {
      moveX,
      moveY,
      aimAngle: this.aimAngle,
      basicHeld: this.touchBasicHeld || this.keys.has('KeyJ') || this.keys.has('Space'),
      skill1Pressed: this.pendingS1,
      skill2Pressed: this.pendingS2,
      ultPressed: this.pendingUlt,
      dashPressed: this.pendingDash,
      interactPressed: this.pendingInteract,
      clickTarget: this.clickTarget,
    };

    this.pendingS1 = false;
    this.pendingS2 = false;
    this.pendingUlt = false;
    this.pendingDash = false;
    this.pendingInteract = false;

    return input;
  }
}

export const inputManager = new InputManager();
