interface ChartDataset {
    label?: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    borderRadius?: number;
    hoverOffset?: number;
}
interface ChartData {
    labels: string[];
    datasets: ChartDataset[];
}
interface ChartLegendLabels {
    color?: string;
}
interface ChartLegendOptions {
    display?: boolean;
    position?: 'top' | 'bottom' | 'left' | 'right';
    labels?: ChartLegendLabels;
}
interface ChartScaleOptions {
    ticks?: {
        color?: string;
    };
    grid?: {
        color?: string;
        display?: boolean;
    };
    beginAtZero?: boolean;
}
interface ChartOptions {
    responsive?: boolean;
    maintainAspectRatio?: boolean;
    cutout?: string | number;
    plugins?: {
        legend?: ChartLegendOptions;
    };
    scales?: {
        x?: ChartScaleOptions;
        y?: ChartScaleOptions;
    };
}
interface ChartConfig {
    type: 'doughnut' | 'bar' | 'line';
    data: ChartData;
    options?: ChartOptions;
}
declare class Chart {
    constructor(context: HTMLCanvasElement, config: ChartConfig);
}
