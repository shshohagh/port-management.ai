import React from 'react';

interface IpcLogoProps {
  compact?: boolean;
}

export const IpcLogo: React.FC<IpcLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center select-none shrink-0">
      <div className="relative flex flex-col leading-none">
        <div className="flex items-end gap-1.5">
          {!compact && (
            <div className="flex flex-col">
              <span className="text-[19px] font-extrabold tracking-tight text-[#1E3A8A] leading-none">
                IPC
              </span>
              <span className="text-[7px] font-bold tracking-[0.08em] text-[#1E3A8A] mt-0.5 whitespace-nowrap">
                PORT COMPANY
              </span>
            </div>
          )}
          <svg
            width={compact ? 34 : 46}
            height={compact ? 26 : 30}
            viewBox="0 0 64 42"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="IPC Port Company emblem"
          >
            <path
              d="M4 26C16 6 38 2 60 11C42 10 23 14 10 31L4 26Z"
              fill="#F59E0B"
            />
            <path
              d="M8 31C22 14 42 10 60 16C44 17 26 22 14 35L8 31Z"
              fill="#1E40AF"
            />
            <path
              d="M15 36C27 22 44 18 59 22C45 24 31 29 21 39L15 36Z"
              fill="#00A8E8"
            />
            <path
              d="M28 38C36 31 46 28 56 29C47 32 39 36 33 40L28 38Z"
              fill="#EF4444"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
