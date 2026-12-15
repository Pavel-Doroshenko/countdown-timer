import { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  // Состояния компонента (данные, за которыми следит React)
  const [inputMinutes, setInputMinutes] = useState(1);
  const [totalSeconds, setTotalSeconds] = useState(60);
  const [remainingSeconds, setRemainingSeconds] = useState(60);
  const [isRunning, setIsRunning] = useState(false);

  // Параметры SVG-круга
  const size = 240;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;

  // Вычисляем процент заполнения круга (от 0 до 1)
  const progress = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  const strokeDashoffset = circumference * (1 - progress);

  // Эффект запускает интервал, когда isRunning становится true
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        const next = prev - 1;

        // 1. Завершение таймера при достижении нуля
        if (next <= 0) {
          clearInterval(interval);
          setIsRunning(false);
          setTimeout(() => alert('Время вышло! Отсчет завершен.'), 50);
          return 0;
        }

        // 2. Уведомление каждые 60 секунд
        if (next % 60 === 0) {
          const minutesLeft = next / 60;
          setTimeout(() => {
            alert(`Времени стало меньше на одну минуту. Осталось минут: ${minutesLeft}`);
          }, 50);
        }

        return next;
      });
    }, 1000);

    // Очистка интервала при паузе или сбросе
    return () => clearInterval(interval);
  }, [isRunning]);

  // Обработка ввода в поле (ограничение от 1 до 99 минут)
  const handleInputChange = (e) => {
    const rawValue = e.target.value;
    if (rawValue === '') {
      setInputMinutes('');
      return;
    }

    let val = parseInt(rawValue, 10);
    if (isNaN(val)) return;
    if (val > 99) val = 99;
    if (val < 1) val = 1;

    setInputMinutes(val);

    // Сразу обновляем время на экране, если таймер не запущен
    if (!isRunning) {
      const secs = val * 60;
      setTotalSeconds(secs);
      setRemainingSeconds(secs);
    }
  };

  // Кнопка «Старт»
  const handleStart = () => {
    const validMinutes = Math.min(99, Math.max(1, Number(inputMinutes) || 1));
    setInputMinutes(validMinutes);

    if (remainingSeconds === 0 || remainingSeconds === totalSeconds) {
      const secs = validMinutes * 60;
      setTotalSeconds(secs);
      setRemainingSeconds(secs);
    }
    setIsRunning(true);
  };

  // Кнопка «Пауза»
  const handlePause = () => {
    setIsRunning(false);
  };

  // Кнопка «Сброс»
  const handleReset = () => {
    setIsRunning(false);
    const validMinutes = Math.min(99, Math.max(1, Number(inputMinutes) || 1));
    setInputMinutes(validMinutes);
    const secs = validMinutes * 60;
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
  };

  // Форматирование секунд в ММ:СС с ведущими нулями
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
  };

  return (
    <div className="timer-container">
      <h1>Таймер обратного отсчета</h1>

      {/* Поле ввода времени */}
      <div className="controls">
        <label htmlFor="minutes-input">Минуты (1–99):</label>
        <input
          id="minutes-input"
          type="number"
          min="1"
          max="99"
          value={inputMinutes}
          onChange={handleInputChange}
          disabled={isRunning}
        />
      </div>

      {/* Анимированный круговой прогресс-бар */}
      <div className="circle-wrapper">
        <svg width={size} height={size} className="progress-ring">
          <circle
            className="progress-ring__bg"
            strokeWidth={strokeWidth}
            r={radius}
            cx={center}
            cy={center}
          />
          <circle
            className="progress-ring__fill"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            r={radius}
            cx={center}
            cy={center}
          />
        </svg>

        {/* Время и спиннер в центре круга */}
        <div className="time-overlay">
          <span className="time-text">{formatTime(remainingSeconds)}</span>
          {isRunning && (
            <div className="status-indicator">
              <span className="spinner"></span>
              <span>Идет отсчет...</span>
            </div>
          )}
        </div>
      </div>

      {/* Кнопки управления */}
      <div className="buttons">
        {!isRunning ? (
          <button className="btn btn-start" onClick={handleStart}>
            Старт
          </button>
        ) : (
          <button className="btn btn-pause" onClick={handlePause}>
            Пауза
          </button>
        )}
        <button className="btn btn-reset" onClick={handleReset}>
          Сброс
        </button>
      </div>
    </div>
  );
}
