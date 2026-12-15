import { render, screen } from '@/tests/test-utils'
import useChainId from '@/hooks/useChainId'
import { SUNSET_BANNERS } from '@/config/constants.extra'
import SunsetBanner from '.'

jest.mock('@/hooks/useChainId', () => ({
  __esModule: true,
  default: jest.fn(),
}))

const mockUseChainId = useChainId as jest.MockedFunction<typeof useChainId>

describe('SunsetBanner', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it.each(['388', '240'])('renders the Cronos zkEVM sunset banner on chain %s', (chainId) => {
    mockUseChainId.mockReturnValue(chainId)

    render(<SunsetBanner />)

    const banner = screen.getByTestId('sunset-banner')
    expect(screen.getByText('Cronos zkEVM is shutting down on June 3, 2027.')).toBeInTheDocument()
    expect(banner).toHaveTextContent(
      /^Cronos zkEVM is shutting down on June 3, 2027\.Please use the zkEVM Bridge to withdraw your assets from your Safe before this date\. Learn more$/,
    )
  })

  it.each(['25', '1', '324'])('does not render on chain %s', (chainId) => {
    mockUseChainId.mockReturnValue(chainId)

    render(<SunsetBanner />)

    expect(screen.queryByTestId('sunset-banner')).not.toBeInTheDocument()
  })

  it('is not dismissible', () => {
    mockUseChainId.mockReturnValue('388')

    const { container } = render(<SunsetBanner />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(container.querySelector('.MuiAlert-action')).toBeNull()
  })

  it('renders the "Learn more" link opening in a new tab', () => {
    mockUseChainId.mockReturnValue('388')

    render(<SunsetBanner />)

    const link = screen.getByRole('link', { name: 'Learn more' })
    expect(link).toHaveAttribute('href', 'https://zkevm.cronos.org/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('only configures banners for Cronos zkEVM chains', () => {
    expect(Object.keys(SUNSET_BANNERS).sort()).toEqual(['240', '388'])
    expect(SUNSET_BANNERS['25']).toBeUndefined()
  })
})
