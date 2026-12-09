import { Icon } from '../../src';
import { DemoSection } from './DemoSection';

export function IconDemo() {
  const commonIcons = [
    'home',
    'star',
    'search',
    'settings',
    'favorite',
    'add',
    'close',
    'edit',
    'delete',
    'download',
  ];

  return (
    <DemoSection
      title="Icon"
      description="Material Symbols icons with customizable sizes, weights, grades, and fill states."
    >
      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="xs" />
            <span>xs</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="sm" />
            <span>sm</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="md" />
            <span>md</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="lg" />
            <span>lg</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="xl" />
            <span>xl</span>
          </div>
        </div>
      </section>

      <section>
        <h3>Custom Sizes</h3>

        <div className="playground__row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="20px" />
            <span>20px</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="3em" />
            <span>3em</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size={48} />
            <span>48 (px)</span>
          </div>
        </div>
      </section>

      <section>
        <h3>Fill States</h3>

        <div className="playground__row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="lg" filled={false} />
            <span>Outlined</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="star" size="lg" filled={true} />
            <span>Filled</span>
          </div>
        </div>
      </section>

      <section>
        <h3>Weights</h3>

        <div className="playground__row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="settings" size="lg" weight={100} />
            <span>100</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="settings" size="lg" weight={300} />
            <span>300</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="settings" size="lg" weight={400} />
            <span>400</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="settings" size="lg" weight={600} />
            <span>600</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="settings" size="lg" weight={700} />
            <span>700</span>
          </div>
        </div>
      </section>

      <section>
        <h3>Grades</h3>

        <div className="playground__row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="notifications" size="lg" grade={-25} />
            <span>-25</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="notifications" size="lg" grade={0} />
            <span>0</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="notifications" size="lg" grade={200} />
            <span>200</span>
          </div>
        </div>
      </section>

      <section>
        <h3>Common Icons</h3>

        <div className="playground__row" style={{ gap: '16px' }}>
          {commonIcons.map((iconName) => (
            <div
              key={iconName}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Icon name={iconName} size="lg" />
              <span style={{ fontSize: '12px' }}>{iconName}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>Color Variations</h3>

        <div className="playground__row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="favorite" size="lg" style={{ color: 'var(--os-primary)' }} />
            <span>Primary</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="check" size="lg" style={{ color: 'var(--os-success)' }} />
            <span>Success</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="error" size="lg" style={{ color: 'var(--os-danger)' }} />
            <span>Danger</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="warning" size="lg" style={{ color: 'var(--os-warning)' }} />
            <span>Warning</span>
          </div>
        </div>
      </section>
    </DemoSection>
  );
}
