import React from 'react';
import { useNavigate } from 'react-router-dom';
import StripedBanner, { getBannerVariant } from './StripedBanner';

export default function TournamentCard({ tournament, onJoin, onViewRoom, hasJoined }) {
  const navigate = useNavigate();
  const totalSpots = tournament.totalSpots || 48;
  const joinedSpots = tournament.joinedSpots || 0;
  const spotsLeft = Math.max(0, totalSpots - joinedSpots);

  const isCompleted = tournament.status === 'COMPLETED' || Boolean(tournament.isSettled);
  const mapName = tournament.map && tournament.map.toUpperCase().includes('BERMUDA')
    ? tournament.map
    : 'Bermuda';
  const modeLabel = `${tournament.gameType || 'BR'} ${tournament.matchType || 'SOLO'}`;
  const entryFee = Number(tournament.entryFee) || 0;

  const goToDetails = () => {
    navigate(`/contest/${tournament.id}`);
  };

  // Exact PDF card layout (Pages 4 & 5): dark rounded card, striped banner w/ hex logo, title, time · map, orange entry/slots line, button
  return (
    <div className="bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A]/70 rounded-2xl p-3.5 space-y-3 transition-all">
      {/* Striped Banner matching PDF */}
      <div onClick={goToDetails} className="cursor-pointer">
        <StripedBanner
          title={tournament.title || `${modeLabel} MATCH`}
          variant={getBannerVariant(tournament)}
          heightClass="h-[74px]"
        />
      </div>

      {/* Title & Metadata */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h3
            onClick={goToDetails}
            className="font-extrabold text-white text-base leading-snug truncate cursor-pointer hover:text-[#FF7A1A] transition-colors"
          >
            {tournament.title}
          </h3>
          <span className="shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#0E1117] border border-[#2A313E] text-[#FF7A1A]">
            {modeLabel}
          </span>
        </div>

        <p className="text-xs text-[#8B949E]">
          {tournament.matchTime} · {mapName}
        </p>

        <p className="text-xs font-bold text-[#FF7A1A]">
          Entry ₹{entryFee} · {tournament.perKill > 0 ? `₹${tournament.perKill}/kill` : `Win ₹${tournament.winPrize || tournament.prizePool}`} · {spotsLeft > 0 ? `${spotsLeft} of ${totalSpots} slots left` : 'Match Full'}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={goToDetails}
          className="flex-1 py-2.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-xs transition-all active:scale-[0.99]"
        >
          View details
        </button>

        {hasJoined ? (
          <button
            onClick={() => (onViewRoom ? onViewRoom(tournament) : goToDetails())}
            className="flex-1 py-2.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-xs transition-all active:scale-[0.99]"
          >
            Room details
          </button>
        ) : !isCompleted && spotsLeft > 0 && onJoin ? (
          <button
            onClick={() => onJoin(tournament)}
            className="flex-1 py-2.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-xs transition-all active:scale-[0.99]"
          >
            Join (₹{entryFee})
          </button>
        ) : null}
      </div>
    </div>
  );
}
