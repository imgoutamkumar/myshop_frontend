"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export type Tree = {
  ID: string;
  Name: string;
  ParentID: string | null;
  children?: Tree[];
};

type ActivePathItem = {
  node: Tree;
  direction: "left" | "right";
};

type Props = {
  tree: Tree[];
  title?: string;
  label: string;
  value?: string;
  error?: boolean;
  onChange: (val: string) => void;
};

/** Resolves a readable breadcrumb path (e.g. "Bags › Totes") when controlled via `value` */
function findPathNames(nodes: Tree[], targetId: string): string[] | null {
  for (const node of nodes) {
    if (node.ID === targetId) return [node.Name];
    if (node.children?.length) {
      const childPath = findPathNames(node.children, targetId);
      if (childPath) return [node.Name, ...childPath];
    }
  }
  return null;
}

export const MultiLevelSelect = ({
  tree,
  title,
  label,
  value,
  error = false,
  onChange,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [activePath, setActivePath] = useState<ActivePathItem[]>([]);
  const [internalSelected, setInternalSelected] = useState<{
    id: string;
    label: string;
  } | null>(null);

  const selectedId = value !== undefined ? value : internalSelected?.id ?? "";

  const displayLabel = useMemo(() => {
    if (value !== undefined) {
      if (!value) return null;
      const path = findPathNames(tree, value);
      return path ? path.join(" › ") : internalSelected?.label ?? null;
    }
    return internalSelected?.label ?? null;
  }, [value, tree, internalSelected]);

  const computeDirection = (
    el: HTMLDivElement,
    level: number
  ): "left" | "right" => {
    const rect = el.getBoundingClientRect();
    const subMenuWidth = 216;
    const windowWidth =
      typeof window !== "undefined" ? window.innerWidth : 1000;
    const previousDirection =
      level > 0 ? activePath[level - 1]?.direction : "right";

    if (previousDirection === "left") {
      return rect.left - subMenuWidth > 8 ? "left" : "right";
    }
    return rect.right + subMenuWidth > windowWidth - 8 ? "left" : "right";
  };

  const handleOpenBranch = (
    el: HTMLDivElement,
    node: Tree,
    level: number
  ) => {
    const direction = computeDirection(el, level);
    setActivePath((prev) => [...prev.slice(0, level), { node, direction }]);
  };

  const handleSelect = (
    e: React.MouseEvent<HTMLDivElement>,
    node: Tree,
    level: number
  ) => {
    e.stopPropagation();
    const hasChildren = Boolean(node.children && node.children.length > 0);

    // On touch/mobile, tapping a parent expands its submenu instead of doing nothing
    if (hasChildren) {
      handleOpenBranch(e.currentTarget, node, level);
      return;
    }

    const trail = [
      ...activePath.slice(0, level).map((p) => p.node.Name),
      node.Name,
    ].join(" › ");

    onChange(node.ID);
    setInternalSelected({ id: node.ID, label: trail });
    setOpen(false);
    setActivePath([]);
  };

  const renderMenuLevel = (items: Tree[], level: number) => {
    if (!items || items.length === 0) {
      if (level === 0) {
        return (
          <div className="w-[216px] px-3 py-4 text-center text-xs font-medium text-[#8C6570]">
            No categories found
          </div>
        );
      }
      return null;
    }

    const parentDirection =
      level > 0 ? activePath[level - 1]?.direction : "right";

    return (
      <div
        className={
          level === 0
            ? "w-[216px] py-1.5"
            : `absolute top-[-6px] w-[216px] rounded-xl border border-[#E5B2C3] bg-white py-1.5 text-[#3E2329] shadow-[0_14px_34px_rgba(166,64,98,0.18)] z-50 ${
                parentDirection === "left" ? "right-[98%]" : "left-[98%]"
              }`
        }
      >
        {items.map((item) => {
          const hasChildren = Boolean(item.children && item.children.length > 0);
          const isHovered = activePath[level]?.node.ID === item.ID;
          const isSelected = !hasChildren && selectedId === item.ID;
          const opensLeft =
            isHovered && activePath[level]?.direction === "left";

          return (
            <div
              key={item.ID}
              onMouseEnter={(e) =>
                handleOpenBranch(e.currentTarget, item, level)
              }
              onClick={(e) => handleSelect(e, item, level)}
              className={`relative mx-1.5 px-2.5 py-2 rounded-lg cursor-pointer text-sm flex items-center justify-between gap-2 transition-colors ${
                isSelected
                  ? "bg-[#FAE8EF] text-[#9E385A] font-semibold"
                  : isHovered
                  ? "bg-[#FFF2F6] text-[#9E385A] font-medium"
                  : "text-[#3E2329] hover:bg-[#FFF2F6] hover:text-[#9E385A]"
              }`}
            >
              <span className="truncate">{item.Name}</span>

              {hasChildren ? (
                opensLeft ? (
                  <ChevronLeft className="h-3.5 w-3.5 text-[#B58996] shrink-0" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-[#B58996] shrink-0" />
                )
              ) : isSelected ? (
                <Check className="h-3.5 w-3.5 text-[#C8557A] shrink-0" />
              ) : null}

              {isHovered &&
                hasChildren &&
                renderMenuLevel(item.children!, level + 1)}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-2">
      <Label className="text-[11px] font-bold uppercase tracking-wider text-[#6E4450]">
        {label}
      </Label>

      <Popover
        open={open}
        onOpenChange={(isOpen) => {
          setOpen(isOpen);
          if (!isOpen) setActivePath([]);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={`w-full h-10 rounded-xl border bg-white px-3 text-sm font-normal justify-between shadow-none hover:bg-white transition-all cursor-pointer ${
              error
                ? "border-[#B8305B] focus-visible:border-[#B8305B] focus-visible:ring-[#B8305B]/25"
                : open
                ? "border-[#C8557A] ring-2 ring-[#C8557A]/25"
                : "border-[#E2ADC0] hover:border-[#C8557A] focus-visible:border-[#C8557A] focus-visible:ring-[#C8557A]/30"
            }`}
          >
            <span
              className={`truncate ${
                displayLabel ? "text-[#3E2329] font-medium" : "text-[#A47D88]"
              }`}
            >
              {displayLabel || title || "Select Category"}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#8C6570] shrink-0 transition-transform duration-200 ${
                open ? "rotate-180 text-[#C8557A]" : ""
              }`}
            />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          sideOffset={6}
          className="p-0 w-max overflow-visible border-none bg-transparent shadow-none"
        >
          <div className="rounded-xl border border-[#E5B2C3] bg-white text-[#3E2329] shadow-[0_14px_34px_rgba(166,64,98,0.18)]">
            {renderMenuLevel(tree, 0)}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};