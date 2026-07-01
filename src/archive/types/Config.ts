export interface Config {
    name: string;
    version: string;
    debug: boolean;
    port?: number;
    database?: {
        url: string;
    };
    ai?: {
        model: string;
        temperature: number;
    };
}

export interface SystemState {
    isRunning: boolean;
    isInitialized: boolean;
    startTime: number | null;
    evolutionCount: number;
    lastReflection: number | null;
}