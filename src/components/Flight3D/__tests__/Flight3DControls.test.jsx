import '@testing-library/jest-dom/vitest';
import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Flight3DControls from '../Flight3DControls';

describe('Flight3DControls', () => {
    test('highlights active buttons and handles clicks', () => {
        const onSelectMode = vi.fn();
        const onSelectTime = vi.fn();
        const onBack = vi.fn();

        render(
            <Flight3DControls
                cameraMode="chase"
                onSelectMode={onSelectMode}
                timeMode="evening"
                onSelectTime={onSelectTime}
                onBack={onBack}
            />
        );

        expect(screen.getByText('chase')).toHaveClass('active');
        expect(screen.getByText('evening')).toHaveClass('active');
        expect(screen.getByText('orbit')).not.toHaveClass('active');

        fireEvent.click(screen.getByText('orbit'));
        expect(onSelectMode).toHaveBeenCalledWith('orbit');

        fireEvent.click(screen.getByText('night'));
        expect(onSelectTime).toHaveBeenCalledWith('night');

        fireEvent.click(screen.getByText('← Back to Radar'));
        expect(onBack).toHaveBeenCalledTimes(1);
    });
});
