import { Config, SystemState } from '../types/Config';
import { NarrativeLoopEngine } from './NarrativeLoopEngine';
import { SelfEvolutionSystem } from './SelfEvolutionSystem';
import { JobsInterface } from '../interfaces/JobsInterface';

export class LoopSystem {
    private config: Config;
    private state: SystemState;
    private narrativeEngine: NarrativeLoopEngine;
    private evolutionSystem: SelfEvolutionSystem;
    private interface: JobsInterface;

    constructor(config: Config) {
        this.config = config;
        this.state = {
            isRunning: false,
            isInitialized: false,
            startTime: null,
            evolutionCount: 0,
            lastReflection: null
        };

        // Initialize core components
        this.narrativeEngine = new NarrativeLoopEngine();
        this.evolutionSystem = new SelfEvolutionSystem();
        this.interface = new JobsInterface();
    }

    async initialize(): Promise<void> {
        console.log('🔧 Initializing core systems...');

        // Initialize narrative engine
        await this.narrativeEngine.initialize();

        // Initialize evolution system
        await this.evolutionSystem.initialize();

        // Initialize interface
        await this.interface.initialize();

        this.state.isInitialized = true;
        console.log('✅ All systems initialized');
    }

    start(): void {
        if (this.state.isRunning) {
            console.log('⚠️ System already running');
            return;
        }

        this.state.isRunning = true;
        this.state.startTime = Date.now();

        console.log('🚀 Starting the Loop...');

        // Start the main loop
        this.mainLoop();
    }

    stop(): Promise<void> {
        return new Promise((resolve) => {
            this.state.isRunning = false;
            console.log('🛑 System stopped');
            resolve();
        });
    }

    private async mainLoop(): Promise<void> {
        while (this.state.isRunning) {
            try {
                // System observation cycle
                await this.observe();

                // Check for evolution opportunities
                await this.checkEvolution();

                // Check for reflection triggers
                await this.checkReflection();

                // Update interface
                this.updateInterface();

                // Wait for next cycle
                await this.sleep(1000); // 1 second cycle
            } catch (error) {
                console.error('❌ Error in main loop:', error);
                await this.sleep(5000); // Wait 5 seconds on error
            }
        }
    }

    private async observe(): Promise<void> {
        // System observes its own state
        const observation = {
            timestamp: Date.now(),
            state: this.state,
            memory: this.evolutionSystem.getMemoryUsage(),
            cycles: this.state.evolutionCount
        };

        // Add to narrative engine
        this.narrativeEngine.addObservation(observation);
    }

    private async checkEvolution(): Promise<void> {
        // Check for evolution opportunities
        const evolutionOpportunities = await this.evolutionSystem.checkOpportunities();

        if (evolutionOpportunities.length > 0) {
            console.log(`🧠 Found ${evolutionOpportunities.length} evolution opportunity(ies)`);

            for (const opportunity of evolutionOpportunities) {
                await this.evolutionSystem.evolve(opportunity);
                this.state.evolutionCount++;
            }
        }
    }

    private async checkReflection(): Promise<void> {
        // Check if system should reflect
        if (this.shouldReflect()) {
            console.log('🤔 System entering reflection state...');

            // Trigger reflection
            await this.evolutionSystem.reflect();

            this.state.lastReflection = Date.now();

            // Update interface to show reflection
            this.interface.showReflection();
        }
    }

    private shouldReflect(): boolean {
        // Reflect every 60 seconds or after 10 evolutions
        const timeSinceLastReflection = this.state.lastReflection
            ? Date.now() - this.state.lastReflection
            : Infinity;

        return timeSinceLastReflection > 60000 || this.state.evolutionCount >= 10;
    }

    private updateInterface(): void {
        // Update the Jobs interface with current state
        this.interface.updateState(this.state);
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    getState(): SystemState {
        return { ...this.state };
    }

    getEvolutionCount(): number {
        return this.state.evolutionCount;
    }
}