import {
  AppBar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { useMemo, useState } from 'react';
import { ACCOUNTS, formatMinor, TRANSACTIONS } from './data';

/**
 * The same screen pieces as NeoBank: cards, a sortable table, a dialog with a
 * validated field. Notice what MUI gives for free (focus trap, ARIA, ripple,
 * sort labels) and what it costs (bundle size, Emotion runtime, its design).
 */
export function App() {
  const { mode, setMode } = useColorScheme();
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const rows = useMemo(
    () =>
      [...TRANSACTIONS].sort((a, b) =>
        order === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date),
      ),
    [order],
  );
  const amountError = submitted && !/^\d+(\.\d{1,2})?$/.test(amount.replace(/,/g, ''));

  return (
    <>
      <AppBar position="static" color="default" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" component="span" color="primary" sx={{ flexGrow: 1 }}>
            NeoBank · MUI lab
          </Typography>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={mode ?? 'system'}
            onChange={(_event, value: 'light' | 'dark' | 'system' | null) => {
              if (value) setMode(value);
            }}
            aria-label="Theme"
          >
            <ToggleButton value="light">Light</ToggleButton>
            <ToggleButton value="dark">Dark</ToggleButton>
            <ToggleButton value="system">System</ToggleButton>
          </ToggleButtonGroup>
          <Button
            variant="contained"
            onClick={() => {
              setOpen(true);
            }}
          >
            New transfer
          </Button>
        </Toolbar>
      </AppBar>

      <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Overview
        </Typography>
        <Grid container spacing={2} sx={{ mb: 4 }}>
          {ACCOUNTS.map((account) => (
            <Grid key={account.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <CardActionArea>
                  <CardContent>
                    <Typography variant="overline" color="text.secondary">
                      {account.kind} · {account.masked}
                    </Typography>
                    <Typography variant="h6" component="h2">
                      {account.name}
                    </Typography>
                    <Typography
                      variant="h5"
                      color={account.balanceMinor < 0n ? 'error' : 'text.primary'}
                      sx={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {formatMinor(account.balanceMinor, account.currency)}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>

        <TableContainer component={Card}>
          <Table aria-label="Transactions for Everyday Savings">
            <TableHead>
              <TableRow>
                <TableCell sortDirection={order}>
                  <TableSortLabel
                    active
                    direction={order}
                    onClick={() => {
                      setOrder(order === 'asc' ? 'desc' : 'asc');
                    }}
                  >
                    Date
                  </TableSortLabel>
                </TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((tx) => (
                <TableRow key={tx.id} hover>
                  <TableCell>{tx.date}</TableCell>
                  <TableCell>{tx.description}</TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      fontVariantNumeric: 'tabular-nums',
                      color: tx.amountMinor > 0n ? 'success.main' : 'text.primary',
                    }}
                  >
                    {formatMinor(tx.amountMinor, 'INR', true)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        aria-labelledby="transfer-title"
        aria-describedby="transfer-description"
      >
        <DialogTitle id="transfer-title">New transfer</DialogTitle>
        <DialogContent>
          <DialogContentText id="transfer-description">
            Send money to a saved payee.
          </DialogContentText>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField select label="To payee" defaultValue="ben-2201">
              <MenuItem value="ben-2201">Sneha Patil · HDFC Bank •••• 3318</MenuItem>
              <MenuItem value="ben-2203">Ravi Kulkarni · SBI •••• 5170</MenuItem>
            </TextField>
            <TextField
              label="Amount (INR)"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
              }}
              error={amountError}
              helperText={
                amountError ? 'Enter an amount like 1500 or 1500.50' : 'Up to two decimal places'
              }
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setSubmitted(true);
            }}
          >
            Review transfer
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
