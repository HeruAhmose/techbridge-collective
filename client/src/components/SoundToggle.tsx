/**
 * SoundToggle — Animated sound mute/unmute button
 * Shows animated waveform bars when sound is on, flat lines when muted.
 */
import { useCallback, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { tbSoundEngine } from "../lib/TBSoundEngine";

const subscribe = (listener: () => void) => tbSoundEngine.subscribe(listener);
const snapshot = () => tbSoundEngine.isEnabled();
const serverSnapshot = () => false;

export default function SoundToggle() {
  const muted = !useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  const toggle = useCallback(() => {
    if (tbSoundEngine.isEnabled()) {
      tbSoundEngine.setMuted(true);
    } else if (tbSoundEngine.setMuted(false)) {
      tbSoundEngine.play("nav_click");
    }
  }, []);

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1 px-2 py-1.5 rounded-lg transition-all hover:scale-105"
      style={{
        background: "rgba(201, 162, 39, 0.1)",
        border: "1px solid rgba(201, 162, 39, 0.2)",
      }}
      aria-label={muted ? "Enable sounds" : "Mute sounds"}
      aria-pressed={!muted}
      data-techbridge-sound={muted ? "off" : "on"}
      title={muted ? "Enable sounds" : "Mute sounds"}
    >
      {/* Waveform bars */}
      <div className="flex items-end gap-[2px] h-4">
        {[0, 1, 2, 3].map(i => (
          <motion.div
            key={i}
            className="w-[3px] rounded-full"
            style={{
              background: muted ? "rgba(253, 248, 240, 0.2)" : "#C9A227",
            }}
            animate={
              muted
                ? { height: 4 }
                : {
                    height:
                      [6, 14, 8, 12][i % 4] +
                      Math.sin(Date.now() / 200 + i) * 2,
                  }
            }
            transition={
              muted
                ? { duration: 0.2 }
                : {
                    duration: 0.4 + i * 0.1,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut",
                  }
            }
          />
        ))}
      </div>
    </button>
  );
}
