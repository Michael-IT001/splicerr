<script lang="ts">
    import { onDestroy } from "svelte"
    import { normalizeSearchQuery } from "$lib/shared/search"
    import { querySplice, SoundsSearchAutocomplete } from "$lib/splice/api"
    import Search from "lucide-svelte/icons/search"
    import { Card } from "$lib/components/ui/card"
    import { Button } from "$lib/components/ui/button"
    import { cn } from "$lib/utils"
    import type {
        AutocompleteSuggestion,
        SoundsSearchAutocompleteResponse,
    } from "$lib/splice/types"

    let {
        value = $bindable(),
        onsubmit,
        class: className,
        inputRef = $bindable(null!),
    }: {
        value: string
        onsubmit: () => void
        class?: string
        inputRef?: HTMLInputElement
    } = $props()

    let lastSubmittedValue: string | undefined
    let lastSuggestionValue = $state("")

    let open = $state(false)
    let selectIndex = $state(-1)

    let suggestions = $state<AutocompleteSuggestion[]>([])

    let timer: ReturnType<typeof setTimeout> | undefined
    let suggestionGeneration = 0
    const debounce = (action: () => void, time = 200) => {
        clearTimeout(timer)
        timer = setTimeout(action, time)
    }

    const submit = () => {
        clearTimeout(timer)
        lastSubmittedValue = normalizeSearchQuery(value)
        onsubmit()
    }

    async function updateSuggestions(term: string, generation: number) {
        if (!term) return
        try {
            const response = await querySplice(SoundsSearchAutocomplete, { term })
            if (generation !== suggestionGeneration || term !== normalizeSearchQuery(value)) return
            suggestions = (response as SoundsSearchAutocompleteResponse | null)
                ?.data?.soundsSearchSuggestions?.results ?? []
            lastSuggestionValue = term.toLowerCase()
        } catch {
            if (generation === suggestionGeneration) suggestions = []
        }
    }

    function handleInput(text: string, composing = false) {
        value = text
        const generation = ++suggestionGeneration
        clearTimeout(timer)
        selectIndex = -1
        suggestions = []
        open = true
        if (composing) return
        const term = normalizeSearchQuery(text)
        debounce(() => {
            submit()
            void updateSuggestions(term, generation)
        })
    }

    onDestroy(() => {
        clearTimeout(timer)
        suggestionGeneration++
    })
</script>

<div class={cn("w-[240px] flex-grow flex-shrink-0", className)}>
    <label
        class={cn(
            "glass-control flex items-center px-5 rounded-full w-full cursor-text gap-2 focus-within:ring-ring focus:ring-ring h-12 justify-between whitespace-nowrap py-2 text-sm focus-within:outline-none focus:outline-none focus-within:ring-1 focus:ring-1 disabled:cursor-not-allowed disabled:opacity-50",
            className
        )}
    >
        <Search class="mr-2 size-5 shrink-0 text-muted-foreground" />
        <input
            aria-label="Search samples"
            bind:value
            bind:this={inputRef}
            placeholder="Search samples, packs, genres..."
            onfocus={() => (open = true)}
            onblur={() => (open = false)}
            onkeydown={(event) => {
                if (event.isComposing) return
                if (event.key === "Enter") {
                    open = false
                    submit()
                    return
                } else if (event.key === "Escape") {
                    open = false
                    return
                }
                if (event.key === "ArrowDown") {
                    selectIndex = Math.min(
                        selectIndex + 1,
                        suggestions.length - 1
                    )
                } else if (event.key === "ArrowUp") {
                    if (selectIndex == -1) {
                        open = false
                    }
                    selectIndex = Math.max(selectIndex - 1, -1)
                }
                if (event.key == "ArrowUp" || event.key == "ArrowDown") {
                    if (selectIndex >= 0 && selectIndex < suggestions.length) {
                        suggestionGeneration++
                        value = suggestions[selectIndex].autocompleteTerm
                        if (normalizeSearchQuery(value) !== lastSubmittedValue) {
                            debounce(submit)
                        }
                        open = true
                    }
                    if (suggestions.length > 0) {
                        event.preventDefault()
                    }
                }
            }}
            oninput={(event) => handleInput(event.currentTarget.value, event instanceof InputEvent && event.isComposing)}
            oncompositionend={(event) => handleInput(event.currentTarget.value)}
            class="select-text placeholder:text-muted-foreground/80 flex h-10 w-full rounded-md bg-transparent py-3 outline-none disabled:cursor-not-allowed disabled:opacity-50 text-[15px]"
        />
    </label>
    <div class="relative w-full">
        <div class="absolute top-2 z-20">
            <!-- TODO: Use a popover instead -->
            <Card
                class={cn(
                    "flex-col rounded-2xl p-1 min-w-56",
                    open && suggestions.length > 0 ? "flex" : "hidden"
                )}
            >
                {#each suggestions as suggestion, index}
                    <Button
                        class={cn(
                            "w-full text-left justify-normal font-normal text-sm duration-250 h-7",
                            index == selectIndex
                                ? "bg-accent text-accent-foreground"
                                : "hover:bg-transparent hover:text-current"
                        )}
                        onmousemove={() => (selectIndex = index)}
                        size="sm"
                        tabindex={-1}
                        variant="ghost"
                        onmousedown={(event) => {
                            event.preventDefault()
                            suggestionGeneration++
                            value = suggestion.autocompleteTerm
                            open = false
                            submit()
                        }}
                    >
                        <span>
                            <span>{lastSuggestionValue}</span><span
                                class="text-muted-foreground"
                                >{(
                                    suggestion.autocompleteTerm as string
                                ).substring(lastSuggestionValue.length)}</span
                            >
                        </span>
                    </Button>
                {/each}
            </Card>
        </div>
    </div>
</div>
