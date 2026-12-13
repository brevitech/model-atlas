// Adapter contracts for future live integrations. The prototype uses
// the static JSON in src/data; each adapter below documents what it will
// need before it can be enabled. Keys must stay server-side (future backend).
import type { CloudRate, FxTable, Hardware, Model, PriceListing } from '../types'

export interface AdapterStatus { id: string; enabled: boolean; reason: string }

export interface ModelSpecAdapter { status: AdapterStatus; fetchModel(repoId: string): Promise<Partial<Model>> }
export interface HardwareSpecAdapter { status: AdapterStatus; fetchHardware(): Promise<Hardware[]> }
export interface PriceFeedAdapter { status: AdapterStatus; fetchListings(market: string): Promise<PriceListing[]> }
export interface CloudPricingAdapter { status: AdapterStatus; fetchRates(market: string): Promise<CloudRate[]> }
export interface FxAdapter { status: AdapterStatus; fetchRates(base: string): Promise<FxTable> }
