import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ProgressBar,
  Button,
  Slider,
  Panel,
  NumberInput,
  Field,
  Select,
  Checkbox,
  ToastProvider,
  useToast,
  type ProgressBarSize,
  type ProgressBarVariant,
} from '../../src';

import { DemoSection } from './DemoSection';

const variants: ProgressBarVariant[] = [
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'neutral',
];

const sizes: ProgressBarSize[] = [
  'sm',
  'md',
  'lg',
];

type ProcessingStatus =
  | 'idle'
  | 'processing'
  | 'paused'
  | 'completed'
  | 'cancelled';

function BatchProcessingExample() {
  const toast = useToast();

  const [total, setTotal] = useState(50);

  const [processed, setProcessed] =
    useState(0);

  const [status, setStatus] =
    useState<ProcessingStatus>('idle');

  const completionNotifiedRef =
    useRef(false);

  useEffect(() => {
    if (status !== 'processing') {
      return;
    }

    const interval = setInterval(() => {
      setProcessed((previous) =>
        Math.min(total, previous + 1),
      );
    }, 100);

    return () => clearInterval(interval);
  }, [status, total]);

  useEffect(() => {
    if (
      status === 'processing' &&
      processed >= total
    ) {
      setStatus('completed');

      if (!completionNotifiedRef.current) {
        completionNotifiedRef.current = true;

        toast.success(
          'Batch processing complete',
          {
            description:
              `Successfully processed ${total} files.`,
          },
        );
      }
    }
  }, [
    status,
    processed,
    total,
    toast,
  ]);

  function start() {
    completionNotifiedRef.current = false;

    setProcessed(0);
    setStatus('processing');

    toast.info('Batch processing started', {
      description:
        `Processing ${total} files.`,
      duration: 2500,
    });
  }

  function pause() {
    setStatus('paused');
  }

  function resume() {
    setStatus('processing');
  }

  function cancel() {
    setStatus('cancelled');

    toast.warning('Processing cancelled', {
      description:
        `${processed} of ${total} files completed.`,
    });
  }

  function reset() {
    setStatus('idle');
    setProcessed(0);

    completionNotifiedRef.current = false;
  }

  const isActive =
    status === 'processing' ||
    status === 'paused';

  const percentage = Math.round(
    (processed / total) * 100,
  );

  const statusLabels: Record<
    ProcessingStatus,
    string
  > = {
    idle: 'Ready to process',
    processing: 'Processing files...',
    paused: 'Processing paused',
    completed: 'Processing complete',
    cancelled: 'Processing cancelled',
  };

  const statusVariants: Record<
    ProcessingStatus,
    ProgressBarVariant
  > = {
    idle: 'neutral',
    processing: 'primary',
    paused: 'warning',
    completed: 'success',
    cancelled: 'danger',
  };

  return (
    <Panel
      header="Batch File Processor"
      footer={
        <>
          {status === 'idle' ||
          status === 'completed' ||
          status === 'cancelled' ? (
            <>
              <Button
                variant="secondary"
                onClick={reset}
              >
                Reset
              </Button>

              <Button onClick={start}>
                Start Processing
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="danger"
                onClick={cancel}
              >
                Cancel
              </Button>

              <Button
                variant="secondary"
                onClick={
                  status === 'paused'
                    ? resume
                    : pause
                }
              >
                {status === 'paused'
                  ? 'Resume'
                  : 'Pause'}
              </Button>
            </>
          )}
        </>
      }
      contentStyle={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}
      footerStyle={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 8,
      }}
    >
      <Field label="Number of files">
        <NumberInput
          fullWidth
          min={10}
          max={200}
          step={10}
          value={total}
          disabled={isActive}
          onValueChange={(value) => {
            setTotal(value);
            setProcessed(0);
            setStatus('idle');
          }}
        />
      </Field>

      <ProgressBar
        label={statusLabels[status]}
        value={processed}
        max={total}
        variant={statusVariants[status]}
        size="lg"
        showValue
        striped={status === 'processing'}
        animated={status === 'processing'}
        formatValue={(value, max) =>
          `${value} / ${max} files`
        }
        description={`${percentage}% completed`}
      />

      <span className="playground__muted">
        Status: {status}
      </span>
    </Panel>
  );
}

export function ProgressBarDemo() {
  const [value, setValue] = useState(65);

  const [size, setSize] =
    useState<ProgressBarSize>('md');

  const [variant, setVariant] =
    useState<ProgressBarVariant>('primary');

  const [indeterminate, setIndeterminate] =
    useState(false);

  const [showValue, setShowValue] =
    useState(true);

  const [striped, setStriped] =
    useState(false);

  const [animated, setAnimated] =
    useState(false);

  const [height, setHeight] =
    useState(8);

  function reset() {
    setValue(65);
    setSize('md');
    setVariant('primary');
    setIndeterminate(false);
    setShowValue(true);
    setStriped(false);
    setAnimated(false);
    setHeight(8);
  }

  return (
    <DemoSection
      title="ProgressBar"
      description="Determinate and indeterminate progress indicators with semantic colors, formatting and customizable animations."
    >
      <section>
        <h3>Basic Progress</h3>

        <div className="playground__column">
          <ProgressBar value={0} showValue />

          <ProgressBar value={25} showValue />

          <ProgressBar value={50} showValue />

          <ProgressBar value={75} showValue />

          <ProgressBar value={100} showValue />
        </div>
      </section>

      <section>
        <h3>Sizes</h3>

        <div className="playground__column">
          {sizes.map((size) => (
            <ProgressBar
              key={size}
              size={size}
              label={size.toUpperCase()}
              value={65}
              showValue
            />
          ))}
        </div>
      </section>

      <section>
        <h3>Variants</h3>

        <div className="playground__column">
          {variants.map((variant) => (
            <ProgressBar
              key={variant}
              label={variant}
              variant={variant}
              value={65}
              showValue
            />
          ))}
        </div>
      </section>

      <section>
        <h3>Labels and Descriptions</h3>

        <ProgressBar
          label="Exporting files"
          description="Your images are being converted."
          value={65}
          showValue
        />
      </section>

      <section>
        <h3>Custom Ranges and Formatting</h3>

        <div className="playground__column">
          <ProgressBar
            label="Files processed"
            value={42}
            max={75}
            showValue
            formatValue={(value, max) =>
              `${value} / ${max} files`
            }
          />

          <ProgressBar
            label="Storage usage"
            value={82}
            max={100}
            variant="warning"
            showValue
            formatValue={(value, max) =>
              `${value} / ${max} GB`
            }
          />

          <ProgressBar
            label="Temperature"
            min={-20}
            max={80}
            value={25}
            variant="info"
            showValue
            formatValue={(value) =>
              `${value} °C`
            }
          />
        </div>
      </section>

      <section>
        <h3>Indeterminate Progress</h3>

        <div className="playground__column">
          <ProgressBar
            label="Initializing application"
            indeterminate
            showValue
          />

          <ProgressBar
            label="Connecting"
            indeterminate
            variant="info"
            size="sm"
            showValue
            indeterminateLabel="Connecting..."
          />

          <ProgressBar
            label="Analyzing files"
            indeterminate
            variant="warning"
            size="lg"
          />
        </div>
      </section>

      <section>
        <h3>Striped and Animated</h3>

        <div className="playground__column">
          <ProgressBar
            label="Striped"
            value={65}
            size="lg"
            striped
            showValue
          />

          <ProgressBar
            label="Animated stripes"
            value={65}
            variant="info"
            size="lg"
            striped
            animated
            showValue
          />

          <ProgressBar
            label="Striped indeterminate"
            indeterminate
            striped
            variant="success"
            size="lg"
          />
        </div>
      </section>

      <section>
        <h3>Width</h3>

        <div className="playground__column">
          <ProgressBar
            label="Default width"
            value={65}
            fullWidth={false}
            showValue
          />

          <ProgressBar
            label="Full width"
            value={65}
            fullWidth
            showValue
          />

          <ProgressBar
            label="Custom width"
            value={65}
            fullWidth={false}
            style={{ width: 250 }}
            showValue
          />
        </div>
      </section>

      <section>
        <h3>Custom Styling</h3>

        <div className="playground__column">
          <ProgressBar
            label="Purple progress"
            value={75}
            showValue
            trackStyle={{
              backgroundColor: '#181818',
              height: 16,
              borderRadius: 4,
            }}
            indicatorStyle={{
              backgroundColor: '#8b5cf6',
              borderRadius: 4,
            }}
          />

          <ProgressBar
            label="Gradient progress"
            value={75}
            showValue
            trackStyle={{
              height: 12,
            }}
            indicatorStyle={{
              backgroundImage:
                'linear-gradient(90deg, #38bdf8, #a3e635)',
            }}
          />
        </div>
      </section>

      <section>
        <h3>Interactive Playground</h3>

        <div
          style={{
            display: 'grid',

            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',

            gap: 16,

            alignItems: 'start',
          }}
        >
          <Panel
            header="Live Preview"
            variant="outline"
            contentStyle={{
              minHeight: 180,

              display: 'flex',
              flexDirection: 'column',

              justifyContent: 'center',
            }}
          >
            <ProgressBar
              label="Processing files"
              description={
                indeterminate
                  ? 'Completion percentage is unknown.'
                  : `${value} of 100 files completed.`
              }
              value={value}
              size={size}
              variant={variant}
              showValue={showValue}
              indeterminate={indeterminate}
              striped={striped}
              animated={animated}
              trackStyle={{ height }}
            />
          </Panel>

          <Panel
            header="Configuration"
            contentStyle={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
            footer={
              <Button
                fullWidth
                variant="secondary"
                onClick={reset}
              >
                Reset to Defaults
              </Button>
            }
          >
            <Slider
              label="Progress"
              min={0}
              max={100}
              value={value}
              onValueChange={setValue}
              disabled={indeterminate}
              showValue
              fullWidth
              formatValue={(value) =>
                `${value}%`
              }
            />

            <Field label="Size">
              <Select
                fullWidth
                value={size}
                options={sizes.map((size) => ({
                  value: size,
                  label: size.toUpperCase(),
                }))}
                onValueChange={(value) => {
                  const nextSize =
                    value as ProgressBarSize;

                  setSize(nextSize);

                  setHeight(
                    nextSize === 'sm'
                      ? 4
                      : nextSize === 'md'
                        ? 8
                        : 12,
                  );
                }}
              />
            </Field>

            <Field label="Variant">
              <Select
                fullWidth
                value={variant}
                options={variants.map(
                  (variant) => ({
                    value: variant,
                    label: variant,
                  }),
                )}
                onValueChange={(value) =>
                  setVariant(
                    value as ProgressBarVariant,
                  )
                }
              />
            </Field>

            <Slider
              label="Custom track height"
              min={2}
              max={24}
              value={height}
              onValueChange={setHeight}
              showValue
              fullWidth
              formatValue={(value) =>
                `${value}px`
              }
            />

            <Checkbox
              label="Show value"
              checked={showValue}
              onCheckedChange={setShowValue}
            />

            <Checkbox
              label="Indeterminate"
              checked={indeterminate}
              onCheckedChange={setIndeterminate}
            />

            <Checkbox
              label="Striped"
              checked={striped}
              onCheckedChange={setStriped}
            />

            <Checkbox
              label="Animated stripes"
              checked={animated}
              disabled={!striped}
              onCheckedChange={setAnimated}
            />
          </Panel>
        </div>
      </section>

      <section>
        <h3>Simulated Batch Processing</h3>

        <ToastProvider>
          <BatchProcessingExample />
        </ToastProvider>

        <span className="playground__muted">
          Demonstrates ProgressBar and Toast
          working together during a simulated
          asynchronous processing operation.
          No actual files are modified.
        </span>
      </section>
    </DemoSection>
  );
}