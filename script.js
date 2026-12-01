* { box-sizing: border-box; }

body { 
  margin: 0; 
  font-family: Arial, sans-serif; 
  background: #070b18; 
  color: #e8eefc; 
  height: 100vh;
  height: 100dvh; 
  overflow: hidden; 
  overscroll-behavior: none; 
}

.game { 
  width: 100%; 
  height: 100%; 
  margin: 0 auto; 
  padding: 8px; 
  display: flex; 
  flex-direction: column; 
}

h1 { font-size: 20px; margin: 0 0 4px; text-align: center; }
.subtitle { font-size: 11px; color: #8b9bbd; text-align: center; margin: 0 0 8px; }

/* Сетка (ПК) */
.layout { 
  display: grid; 
  grid-template-columns: minmax(260px, 320px) 1fr; 
  gap: 12px; 
  flex: 1; 
  min-height: 0; 
}

.panel-left { 
  display: flex; 
  flex-direction: column; 
  gap: 10px; 
  min-width: 0; 
  overflow-y: auto; 
  padding-right: 4px; 
}

.panel-left::-webkit-scrollbar { width: 6px; }
.panel-left::-webkit-scrollbar-track { background: #101a30; border-radius: 3px; }
.panel-left::-webkit-scrollbar-thumb { background: #33415e; border-radius: 3px; }

.panel-right { 
  min-width: 0; 
  height: 100%; 
}

/* Контейнер для 3D */
.canvas-wrap { 
  width: 100%; 
  height: 100%; 
  background: #000; 
  border-radius: 12px; 
  overflow: hidden; 
  border: 1px solid #1e2a44; 
  position: relative; 
  touch-action: none; 
}

#viewport { position: absolute; inset: 0; }
#viewport canvas { display: block; width: 100% !important; height: 100% !important; }

/* Элементы интерфейса */
.hud { display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 6px; }
.hud-item { background: #101a30; border: 1px solid #1e2a44; border-radius: 8px; padding: 6px; text-align: center; }
.hud-item span { display: block; font-size: 10px; color: #8b9bbd; }
.hud-item b { font-size: 14px; }

.controls { display: grid; gap: 8px; }
.control { display: block; background: #101a30; border: 1px solid #1e2a44; border-radius: 8px; padding: 8px; }
.control span { display: block; font-size: 12px; margin-bottom: 4px; }

input[type="range"] { 
  width: 100%; 
  height: 32px; 
  accent-color: #ff6b3d; 
  cursor: pointer;
}

.buttons { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
button { 
  padding: 14px; 
  font-size: 16px; 
  font-weight: bold; 
  border: none; 
  border-radius: 10px; 
  cursor: pointer; 
  color: #fff; 
  background: #ff6b3d; 
  touch-action: manipulation; 
  transition: 0.1s; 
}
button:active { transform: scale(0.95); }
#resetBtn { background: #33415e; }
#exitBtn, #backToMenuBtn { background: #33415e; width: 100%; }
#exitBtn:active, #backToMenuBtn:active { background: #455b82; }

.hint { font-size: 10px; color: #8b9bbd; text-align: center; margin-top: 4px; line-height: 1.3; }

.correction-panel { background: #102030; border: 1px solid #2f7d5b; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
.correction-panel h2 { font-size: 14px; margin: 0; color: #6be3a1; }
#applyCorrBtn { width: 100%; background: #2f7d5b; font-size: 14px; padding: 12px; }

/* Заставка */
#startScreen {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: #070b18; display: flex; justify-content: center; align-items: center;
  z-index: 2000; overflow: hidden;
}
.bg-image { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; opacity: 0.6; }
.start-content {
  text-align: center; background: rgba(16, 26, 48, 0.85); padding: 30px 20px; border-radius: 16px;
  border: 1px solid #3d5a9e; box-shadow: 0 0 40px rgba(61, 90, 158, 0.6);
  position: relative; z-index: 1; backdrop-filter: blur(4px); width: 90%; max-width: 400px;
}
.start-content h1 { font-size: 26px; margin-top: 0; color: #fff; text-shadow: 0 0 10px rgba(255,255,255,0.5); }
.start-content p { color: #8b9bbd; font-size: 14px; margin-bottom: 20px; }
.difficulty-buttons { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
.diff-btn { padding: 14px; font-size: 16px; font-weight: bold; border: none; border-radius: 10px; cursor: pointer; color: #fff; width: 100%; touch-action: manipulation; }
.diff-btn.easy { background: #2f7d5b; }
.diff-btn.medium { background: #f0ad4e; }
.diff-btn.hard { background: #d9534f; }
.start-hint { font-size: 11px; color: #666; margin-bottom: 0; }

/* Экран завершения */
#gameOverScreen {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0, 0, 0, 0.85); display: flex; flex-direction: column;
  justify-content: center; align-items: center; z-index: 1000; backdrop-filter: blur(5px); padding: 20px;
}
.game-over-content {
  background: #101a30; border: 2px solid #1e2a44; border-radius: 16px; padding: 25px;
  text-align: center; box-shadow: 0 0 30px rgba(0,0,0,0.5); animation: popIn 0.3s ease-out;
  display: flex; flex-direction: column; gap: 8px; width: 100%; max-width: 350px;
}
#gameResultTitle { font-size: 32px; margin: 0 0 10px 0; }
.win-title { color: #6be3a1; text-shadow: 0 0 10px #6be3a1; }
.lose-title { color: #ff6b6b; text-shadow: 0 0 10px #ff6b6b; }
#gameResultText { font-size: 14px; color: #8b9bbd; margin-bottom: 15px; min-height: 20px; }
#restartBtn { background: #ff6b3d; }
@keyframes popIn { 0% { transform: scale(0.8); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }

/* ========================================================= */
/* =============== АДАПТИВ ДЛЯ МОБИЛЬНЫХ ==================== */
/* ========================================================= */
@media (max-width: 980px) {
  /* Отключаем жесткую фиксацию высоты экрана для телефонов */
  html, body {
    height: auto !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
  }

  /* Разрешаем контейнеру игры расти вниз */
  .game { 
    height: auto !important; 
    min-height: 100vh;
    padding: 6px; 
  }
  
  /* Сетка превращается в вертикальную ленту */
  .layout { 
    display: flex; 
    flex-direction: column; 
    gap: 10px; 
    height: auto !important;
    overflow: visible !important; 
    padding-bottom: 20px;
  }

  /* 3D-сцена сверху, фиксированной высоты */
  .panel-right { 
    order: -1; 
    height: 350px; 
    flex-shrink: 0; 
    width: 100%;
  }

  /* Панель с кнопками просто идет следом вниз */
  .panel-left { 
    overflow-y: visible !important; 
    padding-right: 0; 
    gap: 8px;
    height: auto !important;
  }

  /* Крупные ползунки и кнопки для пальцев */
  input[type="range"] { height: 36px; }
  button { padding: 16px; font-size: 16px; }

  .hint { display: none; }
}

/* Очень узкие экраны */
@media (max-width: 400px) {
  .panel-right { height: 280px; }
  .start-content { padding: 20px 15px; }
  .start-content h1 { font-size: 22px; }
}
