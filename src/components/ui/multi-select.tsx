'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from './command';
import { cn } from '@/lib/utils';

export type MultiSelectOption = {
  value: number;
  label: string;
};

interface MultiSelectProps {
  options: MultiSelectOption[];
  value: number[];
  onChange: (value: number[]) => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  label?: string;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = 'Сонгох',
  emptyText = 'Илэрц олдсонгүй',
  disabled,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const toggleValue = (optionValue: number) => {
    if (disabled) return;
    if (value.includes(optionValue)) {
      onChange(value.filter((id) => id !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const selectedOptions = React.useMemo(
    () => options.filter((option) => value.includes(option.value)),
    [options, value]
  );

  return (
    <Popover open={open} onOpenChange={(val) => !disabled && setOpen(val)}>
      <PopoverTrigger
        asChild
      >
        <button
          type="button"
          disabled={disabled}
          className={cn(
            'flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-left shadow-sm transition-colors hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/20 disabled:cursor-not-allowed disabled:opacity-60',
            selectedOptions.length === 0 && 'text-gray-500'
          )}
        >
          <span className="flex flex-wrap gap-2">
            {selectedOptions.length > 0
              ? selectedOptions.map((option) => (
                  <span
                    key={option.value}
                    className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                  >
                    {option.label}
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleValue(option.value);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          event.stopPropagation();
                          toggleValue(option.value);
                        }
                      }}
                      className="text-gray-400 hover:text-gray-600 focus:outline-none"
                      aria-label="Сонголтыг арилгах"
                    >
                      <X className="h-3 w-3" />
                    </span>
                  </span>
                ))
              : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-gray-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[260px] p-0" align="start">
        <Command className="border-0 shadow-none">
          <CommandInput placeholder="Хайх..." />
          <CommandEmpty>{emptyText}</CommandEmpty>
          <CommandGroup>
            {options.map((option) => {
              const isSelected = value.includes(option.value);
              return (
                <CommandItem
                  key={option.value}
                  onSelect={() => toggleValue(option.value)}
                  className="flex items-center gap-2"
                >
                  <Check
                    className={cn('h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')}
                  />
                  <span>{option.label}</span>
                </CommandItem>
              );
            })}
            {options.length === 0 && (
              <div className="py-3 text-center text-sm text-gray-500">{emptyText}</div>
            )}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
