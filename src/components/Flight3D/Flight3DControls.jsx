const CAMERA_MODES = ['chase', 'orbit', 'cockpit'];
const TIME_MODES = ['day', 'evening', 'night', 'current'];
const barStyle = { position: 'absolute', top: '16px', display: 'flex', gap: '8px', zIndex: 10 };

function ModeButtons({ modes, active, onSelect }) {
    return modes.map((mode) => (
        <button
            key={mode}
            onClick={() => onSelect(mode)}
            className={`flight3d-btn ${active === mode ? 'active' : ''}`}
        >
            {mode}
        </button>
    ));
}

export default function Flight3DControls({ cameraMode, onSelectMode, timeMode, onSelectTime, onBack }) {
    return (
        <>
            <div onMouseDown={(e) => e.stopPropagation()} style={{ ...barStyle, left: '16px' }}>
                <button onClick={onBack} className="flight3d-btn">
                    ← Back to Radar
                </button>
                <ModeButtons modes={CAMERA_MODES} active={cameraMode} onSelect={onSelectMode} />
            </div>

            <div onMouseDown={(e) => e.stopPropagation()} style={{ ...barStyle, right: '16px' }}>
                <ModeButtons modes={TIME_MODES} active={timeMode} onSelect={onSelectTime} />
            </div>
        </>
    );
}