import {
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import "./SelectionBrowser.scss";
import { Button, Icon, IconButton, Row } from "../..";

export interface SelectionBrowserCategory {
    id: string;
    label: string;
    icon?: ReactNode;
}

export interface SelectionBrowserOption {
    value: string;
    label: string;

    category?: string;
    description?: string;
    keywords?: string[];

    icon?: ReactNode;
    preview?: ReactNode;

    disabled?: boolean;
}

export interface SelectionBrowserProps {
    value?: string;

    options: SelectionBrowserOption[];
    categories?: SelectionBrowserCategory[];

    favorites?: string[];

    onValueChange: (value: string) => void;
    onFavoritesChange?: (values: string[]) => void;

    searchable?: boolean;
    showNavigation?: boolean;
    showDescriptions?: boolean;

    disabled?: boolean;

    placeholder?: string;
    searchPlaceholder?: string;
    title?: string;
    size?: "sm" | "md" | "lg";
    className?: string;
}

export function SelectionBrowser({
    value,
    options,
    categories = [],
    favorites = [],

    size = "md",

    onValueChange,
    onFavoritesChange,

    searchable = true,
    showNavigation = true,
    showDescriptions = true,

    disabled = false,

    placeholder = "Select an option...",
    searchPlaceholder = "Search...",
    title = "Select an option",

    className,
}: SelectionBrowserProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const titleId = useId();

    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("all");
    const [activeIndex, setActiveIndex] = useState(0);

    const selected = options.find(
        option => option.value === value
    );

    const enabledOptions = options.filter(
        option => !option.disabled
    );

    const selectedIndex = enabledOptions.findIndex(
        option => option.value === value
    );

    const visibleOptions = useMemo(() => {
        const search = query.trim().toLowerCase();

        return options.filter(option => {
            if (search) {
                const categoryLabel =
                    categories.find(
                        item => item.id === option.category
                    )?.label ?? "";

                const text = [
                    option.label,
                    option.description,
                    categoryLabel,
                    ...(option.keywords ?? []),
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return text.includes(search);
            }

            if (category === "all") return true;

            if (category === "favorites") {
                return favorites.includes(option.value);
            }

            return option.category === category;
        });
    }, [
        options,
        categories,
        favorites,
        query,
        category,
    ]);

    const selectableOptions = visibleOptions.filter(
        option => !option.disabled
    );

    const activeOption =
        selectableOptions[activeIndex];

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
            searchRef.current?.focus();
        }

        if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        if (disabled) setOpen(false);
    }, [disabled]);

    function openBrowser() {
        if (disabled) return;

        setQuery("");
        setCategory(selected?.category ?? "all");
        setActiveIndex(0);
        setOpen(true);
    }

    function closeBrowser() {
        setOpen(false);
    }

    function selectOption(option: SelectionBrowserOption) {
        if (disabled || option.disabled) return;

        onValueChange(option.value);
        closeBrowser();
    }

    function navigate(direction: -1 | 1) {
        if (disabled || !enabledOptions.length) return;

        const count = enabledOptions.length;

        const nextIndex = selectedIndex === -1
            ? direction === 1 ? 0 : count - 1
            : (selectedIndex + direction + count) % count;

        onValueChange(
            enabledOptions[nextIndex].value
        );
    }

    function changeCategory(id: string) {
        setCategory(id);
        setQuery("");
        setActiveIndex(0);
    }

    function toggleFavorite(id: string) {
        if (!onFavoritesChange) return;

        const next = favorites.includes(id)
            ? favorites.filter(item => item !== id)
            : [...favorites, id];

        onFavoritesChange(next);
    }

    function moveActive(direction: -1 | 1) {
        const count = selectableOptions.length;

        if (!count) return;

        const next = (
            Math.min(activeIndex, count - 1)
            + direction
            + count
        ) % count;

        setActiveIndex(next);

        const element =
            dialogRef.current?.querySelector(
                `[data-option-index="${next}"]`
            );

        element?.scrollIntoView({
            block: "nearest",
        });
    }

    const categoryRows = [
        {
            id: "all",
            label: "All",
            count: options.length,
        },

        ...(onFavoritesChange ? [{
            id: "favorites",
            label: "Favorites",
            count: options.filter(
                option => favorites.includes(option.value)
            ).length,
        }] : []),

        ...categories.map(item => ({
            ...item,

            count: options.filter(
                option => option.category === item.id
            ).length,
        })),
    ];

    return (
        <div
            className={[
                "os-selection-browser",
                className,
            ].filter(Boolean).join(" ")}
        >
            <div className="os-selection-browser__trigger-row">
                {showNavigation && (
                    <IconButton
                    icon={<Icon name="keyboard_arrow_left" size="lg" />}
                    onClick={() => navigate(-1)}
                    size={size ?? "md"}
                    disabled={
                        disabled || enabledOptions.length < 2
                    }
                    aria-label="Previous option"
                />
                )}

                <Button
                    ref={triggerRef}
                    type="button"
                    variant="secondary"
                    size={size ?? "md"}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    disabled={disabled}
                    onClick={openBrowser}
                    style={{ minWidth: "200px" }}
                >
                    <Row className="os-selection-browser__trigger-label os-justify-center" >
                        {selected?.label ?? placeholder}
                    </Row>
                </Button>

                {showNavigation && (
                    <IconButton
                    icon={<Icon name="keyboard_arrow_right" size="lg" />}
                    size={size ?? "md"}
                    onClick={() => navigate(1)}
                    disabled={
                        disabled || enabledOptions.length < 2
                    }
                    aria-label="Next option"
                />
                )}
            </div>

            <dialog
                ref={dialogRef}
                className="os-selection-browser__dialog"
                aria-labelledby={titleId}

                onCancel={event => {
                    event.preventDefault();
                    closeBrowser();
                }}

                onClose={() => {
                    setOpen(false);
                    triggerRef.current?.focus();
                }}

                onClick={event => {
                    if (event.target === event.currentTarget) {
                        closeBrowser();
                    }
                }}

                onKeyDown={event => {
                    const fromSearch =
                        event.target === searchRef.current;

                    const fromDialog =
                        event.target === dialogRef.current;

                    if (!fromSearch && !fromDialog) return;

                    if (event.key === "ArrowDown") {
                        event.preventDefault();
                        moveActive(1);
                    }

                    if (event.key === "ArrowUp") {
                        event.preventDefault();
                        moveActive(-1);
                    }

                    if (
                        event.key === "Enter"
                        && activeOption
                    ) {
                        event.preventDefault();
                        selectOption(activeOption);
                    }
                }}
            >
                <div className="os-selection-browser__panel">
                    <header className="os-selection-browser__header">
                        <span id={titleId}>{title}</span>

                        <button
                            type="button"
                            aria-label="Close browser"
                            onClick={closeBrowser}
                        >
                            ×
                        </button>
                    </header>

                    {searchable && (
                        <div className="os-selection-browser__search">
                            <input
                                ref={searchRef}
                                type="search"
                                aria-label="Search options"
                                placeholder={searchPlaceholder}
                                value={query}
                                onChange={event => {
                                    setQuery(event.target.value);
                                    setActiveIndex(0);
                                }}
                            />
                        </div>
                    )}

                    <div className="os-selection-browser__body">
                        <aside
                            className="os-selection-browser__categories"
                            aria-label="Categories"
                        >
                            {categoryRows.map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={[
                                        "os-selection-browser__category",
                                        category === item.id && !query
                                            ? "is-active"
                                            : "",
                                    ].join(" ")}
                                    aria-pressed={
                                        category === item.id && !query
                                    }
                                    onClick={() => {
                                        changeCategory(item.id);
                                    }}
                                >
                                    <span>{item.label}</span>

                                    <small>{item.count}</small>
                                </button>
                            ))}
                        </aside>

                        <div className="os-selection-browser__options">
                            {visibleOptions.map(option => {
                                const index =
                                    selectableOptions.indexOf(option);

                                return (
                                    <div
                                        key={option.value}
                                        data-option-index={
                                            index >= 0
                                                ? index
                                                : undefined
                                        }
                                        className={[
                                            "os-selection-browser__option",

                                            option.value === value
                                                ? "is-selected"
                                                : "",

                                            activeOption?.value
                                                === option.value
                                                ? "is-highlighted"
                                                : "",
                                        ].join(" ")}
                                    >
                                        <button
                                            type="button"
                                            disabled={option.disabled}
                                            aria-pressed={
                                                option.value === value
                                            }
                                            className="os-selection-browser__option-content"
                                            onClick={() => {
                                                selectOption(option);
                                            }}
                                        >
                                            {option.icon}

                                            <div className="os-selection-browser__option-text">
                                                <span>
                                                    {option.label}
                                                </span>

                                                {showDescriptions &&
                                                    option.description && (
                                                        <small>
                                                            {option.description}
                                                        </small>
                                                    )}
                                            </div>

                                            {option.preview}
                                        </button>

                                        {onFavoritesChange && (
                                            <button
                                                type="button"
                                                className="os-selection-browser__favorite"
                                                aria-label={
                                                    `Favorite ${option.label}`
                                                }
                                                aria-pressed={
                                                    favorites.includes(
                                                        option.value
                                                    )
                                                }
                                                onClick={() => {
                                                    toggleFavorite(
                                                        option.value
                                                    );
                                                }}
                                            >
                                                {favorites.includes(
                                                    option.value
                                                ) ? "★" : "☆"}
                                            </button>
                                        )}
                                    </div>
                                );
                            })}

                            {!visibleOptions.length && (
                                <div className="os-selection-browser__empty">
                                    No matching options.
                                </div>
                            )}
                        </div>
                    </div>

                    <footer className="os-selection-browser__footer">
                        <span>
                            {visibleOptions.length} results
                        </span>

                        <span>Esc to close</span>
                    </footer>
                </div>
            </dialog>
        </div>
    );
}