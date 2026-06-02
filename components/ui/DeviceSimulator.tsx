'use client'

import { useEffect, useState } from 'react'
import { SignalIcon, WifiIcon } from '@/components/ui/Icons'

interface DeviceSimulatorProps {
  children: React.ReactNode
}

export function DeviceSimulator({ children }: DeviceSimulatorProps) {
  const [time, setTime] = useState('09:41')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hrs = String(now.getHours()).padStart(2, '0')
      const mins = String(now.getMinutes()).padStart(2, '0')
      setTime(`${hrs}:${mins}`)
    }
    updateTime()
    const interval = setInterval(updateTime, 60000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="sim-container">
      {/* Background soccer glow on desktop */}
      <div className="sim-bg-circles" aria-hidden="true">
        <div className="sim-circle-1" />
        <div className="sim-circle-2" />
        <div className="sim-circle-3" />
      </div>

      {/* The phone container */}
      <div className="sim-phone">
        {/* Buttons on the sides */}
        <div className="sim-btn-side sim-btn-action" />
        <div className="sim-btn-side sim-btn-vol-up" />
        <div className="sim-btn-side sim-btn-vol-down" />
        <div className="sim-btn-side sim-btn-power" />

        {/* Dynamic Island */}
        <div className="sim-dynamic-island">
          <div className="sim-camera-lens" />
        </div>

        {/* iOS Status Bar */}
        <div className="sim-status-bar">
          <span className="sim-time">{time}</span>
          <div className="sim-status-icons">
            <SignalIcon size={13} style={{ opacity: 0.9 }} />
            <WifiIcon size={13} style={{ opacity: 0.9 }} />
            <span className="sim-icon-battery">
              <span className="sim-battery-level" />
            </span>
          </div>
        </div>

        {/* Home Indicator */}
        <div className="sim-home-indicator" />

        {/* Screen Viewport */}
        <div className="sim-screen">
          <div className="sim-content">
            {children}
          </div>
        </div>
      </div>

      <style jsx global>{`
        :root {
          --safe-area-inset-top: 0px;
        }

        /* ==========================================
           1. SIMULATOR RESPONSIVE SYSTEM
           ========================================== */

        /* Desktop Mode (>= 768px) */
        @media (min-width: 768px) {
          :root {
            --safe-area-inset-top: 48px;
          }
          html, body {
            background-color: #030508 !important;
            height: 100vh !important;
            overflow: hidden !important;
          }

          /* Ensure all nested heights behave */
          .app-layout {
            height: 100% !important;
            min-height: 100% !important;
            overflow: hidden;
            position: relative;
          }

          .app-content {
            height: 100% !important;
            min-height: 100% !important;
            padding-bottom: 76px !important; /* height of bottom nav inside phone */
            max-width: 100% !important;
            overflow-y: auto;
            overflow-x: hidden;
          }

          .td-root {
            height: 100% !important;
            padding-bottom: 10px;
          }

          /* Force fixed BottomNav to fit absolute inside simulated screen */
          .bottom-nav {
            position: absolute !important;
            bottom: 0 !important;
            left: 0 !important;
            right: 0 !important;
            transform: none !important;
            width: 100% !important;
            max-width: 100% !important;
            height: 76px !important;
            padding-bottom: 14px !important; /* spacing for home indicator */
            background: rgba(14, 20, 32, 0.95) !important;
            backdrop-filter: blur(16px) !important;
            border-top: 1px solid rgba(255,255,255,0.08) !important;
          }

          /* login adjustment inside simulator */
          .login-root {
            height: 100% !important;
            min-height: 100% !important;
            overflow-y: auto;
          }

          .sim-container {
            position: fixed;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: radial-gradient(circle at 50% 50%, #091420 0%, #020406 100%);
            overflow: hidden;
            z-index: 99999;
          }

          /* Glowing soccer background */
          .sim-bg-circles {
            position: absolute;
            inset: 0;
            pointer-events: none;
            z-index: 0;
          }
          .sim-circle-1 {
            position: absolute;
            top: 20%; left: 25%; width: 500px; height: 500px;
            background: radial-gradient(circle, rgba(0, 200, 83, 0.08) 0%, transparent 70%);
            filter: blur(40px);
          }
          .sim-circle-2 {
            position: absolute;
            bottom: 15%; right: 20%; width: 550px; height: 550px;
            background: radial-gradient(circle, rgba(255, 215, 0, 0.06) 0%, transparent 70%);
            filter: blur(50px);
          }
          .sim-circle-3 {
            position: absolute;
            top: 40%; right: 45%; width: 350px; height: 350px;
            background: radial-gradient(circle, rgba(10, 36, 99, 0.12) 0%, transparent 70%);
            filter: blur(30px);
          }

          /* Physical Phone Chassis */
          .sim-phone {
            position: relative;
            z-index: 10;
            width: 393px; /* iPhone 15 Pro width */
            height: 852px; /* iPhone 15 Pro height */
            background: #000;
            border: 12px solid #282f3c; /* Matte titanium bezel */
            border-radius: 54px;
            box-shadow: 
              0 0 0 3px #181c25,
              0 25px 60px -15px rgba(0, 0, 0, 0.95),
              0 0 100px rgba(0, 200, 83, 0.08);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            animation: phoneEntrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
          }
          @keyframes phoneEntrance {
            from { transform: translateY(30px) scale(0.95); opacity: 0; }
            to { transform: translateY(0) scale(1); opacity: 1; }
          }

          /* Sidebar buttons */
          .sim-btn-side {
            position: absolute;
            background: #181c25;
            width: 3px;
            border-radius: 2px;
          }
          .sim-btn-action { left: -15px; top: 160px; height: 30px; }
          .sim-btn-vol-up { left: -15px; top: 215px; height: 50px; }
          .sim-btn-vol-down { left: -15px; top: 280px; height: 50px; }
          .sim-btn-power { right: -15px; top: 230px; height: 75px; }

          /* Dynamic Island */
          .sim-dynamic-island {
            position: absolute;
            top: 13px;
            left: 50%;
            transform: translateX(-50%);
            width: 106px;
            height: 28px;
            background: #000;
            border-radius: 20px;
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            padding-right: 14px;
            pointer-events: none;
          }
          .sim-camera-lens {
            width: 9px;
            height: 9px;
            background: #141724;
            border-radius: 50%;
            box-shadow: inset 0 0 3px rgba(0,0,255,0.4);
          }

          /* iOS Status Bar */
          .sim-status-bar {
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 48px;
            padding: 0 34px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            z-index: 9999;
            color: #ffffff;
            font-size: 13px;
            font-weight: 600;
            letter-spacing: -0.1px;
            pointer-events: none;
            background: transparent;
          }
          .sim-status-icons {
            display: flex;
            align-items: center;
            gap: 5px;
          }
          .sim-icon {
            font-size: 11px;
          }
          .sim-icon-battery {
            width: 20px;
            height: 10px;
            border: 1px solid rgba(255, 255, 255, 0.7);
            border-radius: 3px;
            padding: 1px;
            position: relative;
            display: inline-flex;
            align-items: center;
          }
          .sim-icon-battery::after {
            content: '';
            position: absolute;
            right: -3px;
            top: 3px;
            width: 2px;
            height: 4px;
            background: rgba(255, 255, 255, 0.7);
            border-radius: 0 1px 1px 0;
          }
          .sim-battery-level {
            height: 100%;
            width: 80%;
            background: #fff;
            border-radius: 1px;
            display: block;
          }

          /* iOS Home Indicator */
          .sim-home-indicator {
            position: absolute;
            bottom: 8px;
            left: 50%;
            transform: translateX(-50%);
            width: 134px;
            height: 5px;
            background: rgba(255, 255, 255, 0.85);
            border-radius: 10px;
            z-index: 10000;
            pointer-events: none;
          }

          /* Screen Viewport */
          .sim-screen {
            flex: 1;
            width: 100%;
            height: 100%;
            position: relative;
            overflow: hidden;
            border-radius: 42px;
            background: #000;
          }

          .sim-content {
            width: 100%;
            height: 100%;
            overflow-y: auto;
            overflow-x: hidden;
            scrollbar-width: none; /* Hide scrollbars for app feel */
          }
          .sim-content::-webkit-scrollbar {
            display: none;
          }
        }

        /* Mobile Mode (< 768px): Hide Phone simulator entirely */
        @media (max-width: 767px) {
          .sim-container {
            width: 100%;
            min-height: 100vh;
            display: block;
          }
          .sim-bg-circles,
          .sim-btn-side,
          .sim-dynamic-island,
          .sim-status-bar,
          .sim-home-indicator {
            display: none !important;
          }
          .sim-phone {
            width: 100%;
            height: auto;
            min-height: 100vh;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            display: block;
          }
          .sim-screen, .sim-content {
            width: 100%;
            overflow: visible;
          }
        }
      `}</style>
    </div>
  )
}
