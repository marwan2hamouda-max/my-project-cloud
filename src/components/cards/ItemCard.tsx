import { useState } from 'react';
import {
  Star,
  Heart,
  ThumbsUp,
  Download,
  Eye,
  Gamepad2,
  BookOpen,
  Folder,
  Check,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';
import { getAspectRatioClass } from '@/lib/theme';
import type { Item, Collection, ViewMode } from '@/types';

interface ItemCardProps {
  item: Item;
  collection: Collection;
  viewMode: ViewMode;
  density: 'compact' | 'comfortable' | 'large';
  selectionMode: boolean;
  selected: boolean;
  onSelect: () => void;
  onEnterSelectionMode: () => void;
  onClick: () => void;
}

export default function ItemCard({
  item,
  collection,
  viewMode,
  selectionMode,
  selected,
  onSelect,
  onEnterSelectionMode,
  onClick,
}: ItemCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  useSettingsStore((state) => state.language);

  const aspectRatioClass = getAspectRatioClass(collection.aspectRatio);

  const statusIcons = [];
  if (item.favorite) statusIcons.push({ icon: Heart, color: 'text-red-400', fill: true });
  if (item.recommended) statusIcons.push({ icon: ThumbsUp, color: 'text-green-400', fill: false });
  if (item.downloadLater) statusIcons.push({ icon: Download, color: 'text-blue-400', fill: false });

  const isWatched = 'watched' in item && item.watched;
  const isPlayed = 'played' in item && item.played;
  const isRead = 'read' in item && item.read;

  if (isWatched) statusIcons.push({ icon: Eye, color: 'text-violet-400', fill: false });
  if (isPlayed) statusIcons.push({ icon: Gamepad2, color: 'text-violet-400', fill: false });
  if (isRead) statusIcons.push({ icon: BookOpen, color: 'text-violet-400', fill: false });

  const selectionCheckbox = selectionMode && (
    <div className="absolute top-2 left-2 z-10" onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      {selected ? (
        <div className="rounded-full bg-violet-500 p-1"><Check className="h-3.5 w-3.5 text-white" /></div>
      ) : (
        <div className="rounded-full border border-white/30 bg-black/50 p-1"><div className="h-3.5 w-3.5" /></div>
      )}
    </div>
  );

  if (viewMode === 'list') {
    return (
      <button
        onClick={onClick}
        onContextMenu={(e) => { e.preventDefault(); onEnterSelectionMode(); }}
        className={cn(
          'w-full flex items-center gap-3 p-2.5 rounded-lg border transition-all duration-200 text-right',
          selected ? 'bg-violet-500/10 border-violet-500/30' : 'bg-[hsl(225,18%,11%)] border-[hsl(225,12%,20%)] hover:border-[hsl(225,12%,30%)] hover:bg-[hsl(225,18%,13%)]'
        )}
      >
        {selectionMode && (
          <div className="shrink-0" onClick={(e) => { e.stopPropagation(); onSelect(); }}>
            <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center', selected ? 'bg-violet-500 border-violet-500' : 'border-muted-foreground')}>
              {selected && <Check className="w-3 h-3 text-white" />}
            </div>
          </div>
        )}
        <div className={cn('w-10 h-14 rounded-md overflow-hidden shrink-0', aspectRatioClass)}>
          {item.image ? (
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[hsl(225,15%,16%)]">
              <Folder className="w-4 h-4 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 text-right">
          <div className="text-sm font-medium text-white truncate">{item.name}</div>
          <div className="flex items-center gap-2 mt-0.5">
            {item.rating > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-yellow-400">
                <Star className="w-3 h-3 fill-yellow-400" />{item.rating}
              </span>
            )}
            {statusIcons.slice(0, 3).map((si, i) => (
              <si.icon key={i} className={cn('w-3 h-3', si.color, si.fill && 'fill-current')} />
            ))}
          </div>
        </div>
      </button>
    );
  }

  if (viewMode === 'gallery') {
    return (
      <div
        className={cn(
          'group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300',
          selected && 'ring-2 ring-violet-500 ring-offset-2 ring-offset-[hsl(225,20%,8%)]'
        )}
        onClick={onClick}
        onContextMenu={(e) => { e.preventDefault(); onEnterSelectionMode(); }}
      >
        <div className={cn('relative overflow-hidden bg-[hsl(225,15%,16%)]', aspectRatioClass)}>
          {item.image ? (
            <img src={item.image} alt={item.name} className={cn('w-full h-full object-cover transition-all duration-500', isHovered && 'scale-110')} />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Folder className="w-10 h-10 text-muted-foreground" />
            </div>
          )}
          {selectionCheckbox}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-sm font-semibold text-white truncate">{item.name}</h3>
            <div className="flex items-center gap-1.5 mt-1">
              {item.rating > 0 && (
                <span className="flex items-center gap-0.5 text-[11px] text-yellow-400">
                  <Star className="w-3 h-3 fill-yellow-400" />{item.rating}
                </span>
              )}
              {statusIcons.slice(0, 3).map((si, i) => (
                <si.icon key={i} className={cn('w-3 h-3', si.color, si.fill && 'fill-current')} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'large-cards') {
    return (
      <div
        className={cn(
          'group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300',
          selected && 'ring-2 ring-violet-500 ring-offset-2 ring-offset-[hsl(225,20%,8%)]'
        )}
        onClick={onClick}
        onContextMenu={(e) => { e.preventDefault(); onEnterSelectionMode(); }}
      >
        <div className={cn('relative overflow-hidden bg-[hsl(225,15%,16%)] rounded-2xl', aspectRatioClass)}>
          {item.image ? (
            <img src={item.image} alt={item.name} className={cn('w-full h-full object-cover transition-all duration-500', isHovered && 'scale-105')} />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Folder className="w-12 h-12 text-muted-foreground" />
            </div>
          )}
          {selectionCheckbox}
        </div>
        <div className="px-3 py-2.5" dir="rtl">
          <h3 className="font-semibold text-white text-sm leading-tight truncate">{item.name}</h3>
          <div className="flex items-center justify-between mt-1.5">
            <div className="flex items-center gap-0.5" dir="ltr">
              {item.rating > 0 && (
                <>
            {[1, 2, 3, 4, 5, 6].map((star) => (
                    <Star key={star} className={cn('w-3 h-3', star <= item.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30')} />
                  ))}
                </>
              )}
            </div>
            <div className="flex items-center gap-1" dir="ltr">
              {statusIcons.slice(0, 4).map((si, i) => (
                <si.icon key={i} className={cn('w-3.5 h-3.5', si.color, si.fill && 'fill-current')} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'comfortable') {
    return (
      <button
        onClick={onClick}
        onContextMenu={(e) => { e.preventDefault(); onEnterSelectionMode(); }}
        className={cn(
          'w-full flex items-center gap-4 p-3 rounded-xl border transition-all duration-200 text-right',
          selected ? 'bg-violet-500/10 border-violet-500/30' : 'bg-[hsl(225,18%,11%)] border-[hsl(225,12%,20%)] hover:border-[hsl(225,12%,30%)] hover:bg-[hsl(225,18%,13%)]'
        )}
      >
        {selectionMode && (
          <div className="shrink-0" onClick={(e) => { e.stopPropagation(); onSelect(); }}>
            <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center', selected ? 'bg-violet-500 border-violet-500' : 'border-muted-foreground')}>
              {selected && <Check className="w-3 h-3 text-white" />}
            </div>
          </div>
        )}
        <div className={cn('w-20 h-28 rounded-lg overflow-hidden shrink-0', aspectRatioClass)}>
          {item.image ? (
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[hsl(225,15%,16%)]">
              <Folder className="w-5 h-5 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 text-right">
          <div className="text-sm font-semibold text-white truncate">{item.name}</div>
          <div className="flex items-center gap-1.5 mt-1" dir="ltr">
            {item.rating > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-yellow-400">
                <Star className="w-3.5 h-3.5 fill-yellow-400" />{item.rating}/5
              </span>
            )}
          </div>
          {statusIcons.length > 0 && (
            <div className="flex items-center gap-1.5 mt-1.5" dir="ltr">
              {statusIcons.slice(0, 4).map((si, i) => (
                <span key={i} className={cn('flex items-center gap-0.5 text-[10px]', si.color)}>
                  <si.icon className={cn('w-3 h-3', si.fill && 'fill-current')} />
                </span>
              ))}
            </div>
          )}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {item.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="px-1.5 py-0.5 text-[9px] rounded-full bg-[hsl(225,15%,16%)] text-muted-foreground border border-[hsl(225,12%,20%)]">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </button>
    );
  }

  // Default: grid
  return (
    <div
      className={cn(
        'group relative rounded-xl overflow-hidden transition-all duration-300 cursor-pointer',
        selected && 'ring-2 ring-violet-500 ring-offset-2 ring-offset-[hsl(225,20%,8%)]'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      onContextMenu={(e) => { e.preventDefault(); onEnterSelectionMode(); }}
    >
      <div className={cn('relative overflow-hidden bg-[hsl(225,15%,16%)] rounded-xl', aspectRatioClass)}>
        {item.image ? (
          <img src={item.image} alt={item.name} className={cn('w-full h-full object-cover transition-all duration-500', isHovered && 'scale-105')} />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Folder className="w-10 h-10 text-muted-foreground" />
          </div>
        )}
        {selectionCheckbox}
      </div>

      <div className="px-2 py-1.5" dir="rtl">
        <div className="flex items-center justify-between gap-1">
          <h3 className="truncate font-medium text-white text-xs leading-tight">{item.name}</h3>
        </div>

        {item.rating > 0 && (
          <div className="flex items-center gap-0.5 mt-0.5" dir="ltr">
            {[1, 2, 3, 4, 5, 6].map((star) => (
              <Star key={star} className={cn('w-2.5 h-2.5', star <= item.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30')} />
            ))}
          </div>
        )}

        {statusIcons.length > 0 && (
          <div className="flex items-center gap-1 mt-1" dir="ltr">
            {statusIcons.slice(0, 4).map((si, i) => (
              <si.icon key={i} className={cn('w-3 h-3', si.color, si.fill && 'fill-current')} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
