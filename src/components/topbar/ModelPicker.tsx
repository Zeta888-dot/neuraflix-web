"use client";

import { useRef, useState } from "react";
import { CaretDown, Check } from "@/components/icons";
import { Menu } from "@/components/ui/Menu";
import { MenuItem } from "@/components/ui/MenuItem";
import type { Model } from "@/lib/models";

type ModelPickerProps = {
  models: Model[];
  value: string;
  onChange: (modelId: string) => void;
};

/**
 * Empty-state topbar slot: shows the current model. Opens the 280px model menu,
 * which reuses the shared menu mechanics (see ui/Menu.tsx).
 */
export function ModelPicker({ models, value, onChange }: ModelPickerProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const selected = models.find((model) => model.id === value) ?? models[0];

  const close = () => setOpen(false);

  return (
    <div className="relative min-w-0">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex min-w-0 items-center gap-1.5 rounded-[10px] px-2.5 py-2 text-[18px] leading-6 font-semibold transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
      >
        <span
          dir="auto"
          className="max-w-[240px] truncate max-md:max-w-[calc(100vw-140px)]"
        >
          {selected.name}
        </span>
        <CaretDown size={16} className="shrink-0 text-muted" />
      </button>

      <Menu
        open={open}
        onClose={close}
        anchorRef={buttonRef}
        label="Select a model"
        fixed
        animate
        className="w-[280px] rounded-2xl p-1.5"
      >
        {models.map((model) => (
          <MenuItem
            key={model.id}
            autoFocusItem={model.id === selected.id}
            onSelect={() => {
              onChange(model.id);
              close();
              buttonRef.current?.focus();
            }}
            className="gap-3 px-3 py-2.5"
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span dir="auto" className="truncate text-[15px] leading-5 font-semibold">
                {model.name}
              </span>
              <span className="text-[13px] leading-4 text-muted">
                {model.description}
              </span>
            </span>
            {model.id === selected.id ? (
              <Check size={18} className="shrink-0 text-text" />
            ) : null}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
