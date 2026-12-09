import {
  useState,
  useRef,
} from 'react';

import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Panel,
  Select,
  Separator,
  Slider,
  ToastProvider,
  useToast,
} from '../../src';

import type {
  ToastPosition,
} from '../../src';

import { DemoSection } from './DemoSection';

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const positions: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

const positionOptions =
  positions.map((position) => ({
    value: position,
    label: position,
  }));

// --------------------------------------------------
// Notification examples
// --------------------------------------------------

function ToastExamples() {
  const toast = useToast();

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [childOpen, setChildOpen] =
    useState(false);

  const [lastAction, setLastAction] =
    useState('None');

  const notificationCountRef = useRef(0);

  const trackedIdRef =
    useRef<string | null>(null);

  function nextNotificationNumber() {
    notificationCountRef.current += 1;

    return notificationCountRef.current;
  }

  function closeDialog(nextOpen: boolean) {
    if (!nextOpen) {
      setChildOpen(false);
    }

    setDialogOpen(nextOpen);
  }

  return (
    <>
      {/* Variants */}

      <section>
        <h3>Notification Variants</h3>

        <div className="playground__row">
          <Button
            variant="secondary"
            onClick={() =>
              toast.show({
                title: 'Default notification',
                description: 'A general application message.',
              })
            }
          >
            Default
          </Button>

          <Button
            variant="secondary"
            onClick={() =>
              toast.success('Project saved', {
                description:
                  'Your changes have been saved.',
              })
            }
          >
            Success
          </Button>

          <Button
            variant="secondary"
            onClick={() =>
              toast.info('Update available', {
                description:
                  'A new version is available.',
              })
            }
          >
            Info
          </Button>

          <Button
            variant="secondary"
            onClick={() =>
              toast.warning('Low storage', {
                description:
                  'Consider freeing up some disk space.',
              })
            }
          >
            Warning
          </Button>

          <Button
            variant="danger"
            onClick={() =>
              toast.error('Export failed', {
                description:
                  'The output file could not be created.',
              })
            }
          >
            Error
          </Button>
        </div>
      </section>

      {/* Durations */}

      <section>
        <h3>Notification Lifetime</h3>

        <div className="playground__row">
          <Button
            variant="outline"
            onClick={() =>
              toast.info('Two-second notification', {
                duration: 2000,
              })
            }
          >
            2 seconds
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              toast.info('Five-second notification', {
                duration: 5000,
              })
            }
          >
            5 seconds
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              toast.info('Ten-second notification', {
                duration: 10000,
              })
            }
          >
            10 seconds
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              toast.info('Persistent notification', {
                duration: 0,
                description:
                  'Remains active until dismissed.',
              })
            }
          >
            Persistent
          </Button>
        </div>
      </section>

      {/* Notification actions */}

      <section>
        <h3>Notification Actions</h3>

        <div className="playground__row">
          <Button
            variant="secondary"
            onClick={() =>
              toast.success('File deleted', {
                description:
                  'You can undo this operation.',
                duration: 10000,
                action: {
                  label: 'Undo',
                  onClick: () => {
                    setLastAction('Delete undone');

                    toast.info('File restored');
                  },
                },
              })
            }
          >
            Undo action
          </Button>

          <Button
            variant="secondary"
            onClick={() =>
              toast.info('Persistent action', {
                duration: 0,
                action: {
                  label: 'Execute',
                  closeOnClick: false,
                  onClick: () =>
                    setLastAction(
                      'Persistent action executed',
                    ),
                },
              })
            }
          >
            Non-closing action
          </Button>

          <Button
            variant="secondary"
            onClick={() =>
              toast.info('Non-dismissible Toast', {
                duration: 3000,
                dismissible: false,
              })
            }
          >
            Non-dismissible
          </Button>
        </div>
      </section>

      {/* Programmatic controls */}

      <section>
        <h3>Programmatic Notification Control</h3>

        <div className="playground__row">
          <Button
            onClick={() => {
              trackedIdRef.current = toast.info(
                'Export in progress',
                {
                  duration: 0,
                  description:
                    'Waiting for export completion.',
                },
              );

              setLastAction(
                'Created tracked notification',
              );
            }}
          >
            Start export
          </Button>

          <Button
            variant="secondary"
            onClick={() => {
              const id = trackedIdRef.current;

              if (!id) {
                return;
              }

              toast.update(id, {
                title: 'Export complete',
                description:
                  'The output file is ready.',
                variant: 'success',
                duration: 4000,
              });

              setLastAction(
                'Updated tracked notification',
              );
            }}
          >
            Complete export
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              const id = trackedIdRef.current;

              if (id) {
                toast.dismiss(id);
                trackedIdRef.current = null;
              }

              setLastAction(
                'Dismissed tracked notification',
              );
            }}
          >
            Dismiss tracked
          </Button>
        </div>
      </section>

      {/* Visibility limit */}

      <section>
        <h3>Hidden Notification Regression Tests</h3>

        <div className="playground__row">
          <Button
            variant="secondary"
            onClick={() => {
              for (let index = 0; index < 8; index++) {
                const number =
                  nextNotificationNumber();

                toast.info(`Notification ${number}`, {
                  duration: 3000 + index * 500,
                });
              }
            }}
          >
            Show 8 notifications
          </Button>

          <Button
            variant="secondary"
            onClick={() => {
              toast.dismissAll();

              toast.info('Persistent A', {
                duration: 0,
              });

              toast.info('Persistent B', {
                duration: 0,
              });

              for (let index = 0; index < 6; index++) {
                toast.success(`Temporary ${index + 1}`, {
                  duration: 3000,
                });
              }
            }}
          >
            Test persistent resurfacing
          </Button>

          <Button
            variant="secondary"
            onClick={() => {
              toast.dismissAll();

              toast.warning('Short-lived hidden Toast', {
                duration: 1500,
              });

              for (let index = 0; index < 6; index++) {
                toast.info(`Long-lived ${index + 1}`, {
                  duration: 6000,
                });
              }
            }}
          >
            Test hidden expiration
          </Button>
        </div>

        <Panel variant="outline" padding="sm">
          <p>
            Set the visible limit to two or three.
          </p>

          <p>
            Persistent notifications should
            reappear when newer notifications
            expire. Expired hidden notifications
            should never reappear.
          </p>
        </Panel>
      </section>

      {/* Modal integration */}

      <section>
        <h3>Modal Portal Integration</h3>

        <div className="playground__row">
          <Button
            variant="secondary"
            onClick={() =>
              toast.info('Portal lifetime test', {
                duration: 10000,
                description:
                  'Open and close Dialogs before this notification expires.',
              })
            }
          >
            Start 10-second test
          </Button>

          <Button
            onClick={() => setDialogOpen(true)}
          >
            Open Dialog
          </Button>
        </div>

        <Dialog
          open={dialogOpen}
          onOpenChange={closeDialog}
          title="Toast modal integration"
          description="Notifications should remain above the native modal backdrop."
          footer={
            <Button
              onClick={() => closeDialog(false)}
            >
              Close Dialog
            </Button>
          }
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <Button
              onClick={() =>
                toast.success('Created inside Dialog')
              }
            >
              Show notification
            </Button>

            <Button
              variant="secondary"
              onClick={() =>
                toast.warning('Persistent modal Toast', {
                  duration: 0,
                })
              }
            >
              Show persistent notification
            </Button>

            <Button
              variant="outline"
              onClick={() => setChildOpen(true)}
            >
              Open nested Dialog
            </Button>

            <Button
              variant="ghost"
              onClick={toast.dismissAll}
            >
              Clear notifications
            </Button>

            <Dialog
              open={childOpen}
              onOpenChange={setChildOpen}
              title="Nested modal"
              size="sm"
              footer={
                <Button
                  onClick={() => setChildOpen(false)}
                >
                  Close child
                </Button>
              }
            >
              <Button
                onClick={() =>
                  toast.info('Nested modal notification')
                }
              >
                Show notification
              </Button>
            </Dialog>
          </div>
        </Dialog>

        <span className="playground__muted">
          For accurate timer testing, disable
          pause-on-hover and pause-on-focus.
        </span>
      </section>

      {/* Cleanup */}

      <section>
        <h3>Notification Management</h3>

        <Panel
          variant="outline"
          padding="sm"
          contentStyle={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <span>
            Last action: <strong>{lastAction}</strong>
          </span>

          <Separator />

          <Button
            variant="danger"
            onClick={() => {
              toast.dismissAll();

              trackedIdRef.current = null;

              setLastAction(
                'All notifications dismissed',
              );
            }}
          >
            Dismiss all
          </Button>
        </Panel>
      </section>
    </>
  );
}

// --------------------------------------------------
// Main demo
// --------------------------------------------------

export function ToastDemo() {
  const [position, setPosition] =
    useState<ToastPosition>('bottom-right');

  const [maxVisible, setMaxVisible] =
    useState(3);

  const [defaultDuration, setDefaultDuration] =
    useState(5000);

  const [width, setWidth] =
    useState(360);

  const [pauseOnHover, setPauseOnHover] =
    useState(true);

  const [pauseOnFocus, setPauseOnFocus] =
    useState(true);

  return (
    <DemoSection
      title="Toast"
      description="Notifications with independent lifetimes, visibility limits, actions and modal-aware portal rendering."
    >
      <section>
        <h3>Provider Configuration</h3>

        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <Field label="Notification position">
            <Select
              options={positionOptions}
              value={position}
              onValueChange={(value) =>
                setPosition(value as ToastPosition)
              }
              fullWidth
            />
          </Field>

          <Slider
            label="Maximum visible notifications"
            min={1}
            max={8}
            step={1}
            value={maxVisible}
            onValueChange={setMaxVisible}
            showValue
            fullWidth
          />

          <Slider
            label="Default duration"
            min={1000}
            max={15000}
            step={500}
            value={defaultDuration}
            onValueChange={setDefaultDuration}
            formatValue={(value) =>
              `${value / 1000}s`
            }
            showValue
            fullWidth
          />

          <Slider
            label="Notification width"
            min={240}
            max={500}
            step={20}
            value={width}
            onValueChange={setWidth}
            formatValue={(value) => `${value}px`}
            showValue
            fullWidth
          />

          <Checkbox
            label="Pause on hover"
            checked={pauseOnHover}
            onCheckedChange={setPauseOnHover}
          />

          <Checkbox
            label="Pause on focus"
            checked={pauseOnFocus}
            onCheckedChange={setPauseOnFocus}
          />
        </Panel>
      </section>

      <ToastProvider
        position={position}
        maxVisible={maxVisible}
        defaultDuration={defaultDuration}
        width={width}
        pauseOnHover={pauseOnHover}
        pauseOnFocus={pauseOnFocus}
      >
        <ToastExamples />
      </ToastProvider>
    </DemoSection>
  );
}