import React from 'react';
import { ROOM_VIEW } from '@/engine/room/roomSpace';

/**
 * Crops the 1000×700 room so the walls fill the frame.
 * Children (backdrop + stickers) are laid out in the full room space.
 */
export const RoomViewport: React.FC<{
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}> = ({ className = '', children, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden ${className}`}
      style={{ aspectRatio: `${ROOM_VIEW.width} / ${ROOM_VIEW.height}` }}
    >
      <div
        className="absolute"
        style={{
          width: `${(1000 / ROOM_VIEW.width) * 100}%`,
          height: `${(700 / ROOM_VIEW.height) * 100}%`,
          left: `${(-ROOM_VIEW.x / ROOM_VIEW.width) * 100}%`,
          top: `${(-ROOM_VIEW.y / ROOM_VIEW.height) * 100}%`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
