import {Wrench,Gauge,ShieldCheck,BatteryCharging,CarFront,Settings2,Zap} from 'lucide-react';
export const services=[
 ['Engine Diagnostics','Computer scanning, warning-light diagnosis, fault tracing and practical repair guidance.',Gauge],
 ['Oil Change & Maintenance','Oil, filters, fluids and routine checks designed around the condition of your vehicle.',Wrench],
 ['Brake Service','Inspection and maintenance of pads, discs, calipers and braking components.',ShieldCheck],
 ['Battery & Starting','Battery health, charging-system and starting checks before you replace parts unnecessarily.',BatteryCharging],
 ['Suspension & Steering','Checks for worn components, steering feel, ride quality and safety-critical movement.',CarFront],
 ['Engine Overhauling','Detailed engine inspection, repair planning and overhaul work when a deeper fix is required.',Settings2],
 ['Throttle & Injectors','Cleaning and inspection for smoother response, idle quality and efficient combustion.',Zap],
 ['Catalytic Converter','Exhaust inspection, troubleshooting and service guidance for performance and emissions concerns.',Gauge]
];

export const serviceSlug = name => name.toLowerCase().replace(/\s*&\s*/g,'-').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
