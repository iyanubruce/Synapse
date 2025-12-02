/**
 * Unified Banking API
 * 
 * This module exports the unified provider adapter interface and all provider implementations.
 * 
 * The adapters have been separated into individual files for better code organization:
 * - IProviderAdapter: Interface definition
 * - HifiBridgeAdapter: HiFi Bridge payment provider implementation
 * - GraphAdapter: Graph API payment provider implementation
 * - BrailsAdapter: Brails payment provider implementation
 */

// Export the interface
export { IProviderAdapter } from './adapters/IProviderAdapter';

// Export all adapter implementations
export { HifiBridgeAdapter } from './adapters/HifiBridgeAdapter';
export { GraphAdapter } from './adapters/GraphAdapter';
export { BrailsAdapter } from './adapters/BrailsAdapter';

// Re-export types for convenience
export * as UnifiedTypes from '../interfaces/unified';
